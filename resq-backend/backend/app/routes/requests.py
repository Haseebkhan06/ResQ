import os
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.media import Media, MediaType
from app.models.request import EmergencyRequest, RequestStatus
from app.models.user import User, UserRole
from app.schemas.media import MediaOut
from app.schemas.request import (
    RequestCreate,
    RequestDetailOut,
    RequestOut,
    RequestStatusUpdate,
    RequestUpdate,
)
from app.services import request_service
from app.services.auth_service import get_current_user, require_role

router = APIRouter(prefix="/api/requests", tags=["requests"])

# Editing/cancelling is only allowed before a rescuer has taken the request,
# so a victim can't silently change details out from under a responder.
_EDITABLE_STATUSES = {RequestStatus.created, RequestStatus.transmitted, RequestStatus.received}


def _get_request_or_404(db: Session, request_id: str) -> EmergencyRequest:
    request = (
        db.query(EmergencyRequest).filter(EmergencyRequest.request_id == request_id).first()
    )
    if request is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
    return request


def _assert_can_view(request: EmergencyRequest, user: User) -> None:
    if user.role == UserRole.victim and request.victim_id != user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own requests",
        )


@router.post("", response_model=RequestOut, status_code=status.HTTP_201_CREATED)
def create_request(
    payload: RequestCreate,
    current_user: User = Depends(require_role(UserRole.victim)),
    db: Session = Depends(get_db),
):
    return request_service.create_request(
        db,
        victim_id=current_user.user_id,
        category=payload.category,
        priority=payload.priority,
        description=payload.description,
        latitude=payload.latitude,
        longitude=payload.longitude,
    )


@router.get("", response_model=list[RequestOut])
def list_requests(
    priority: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    status_filter: Optional[str] = Query(default=None, alias="status"),
    near_lat: Optional[float] = Query(default=None),
    near_lon: Optional[float] = Query(default=None),
    radius_km: Optional[float] = Query(default=None, gt=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = request_service.filter_requests(
        db,
        priority=priority,
        category=category,
        status=status_filter,
        near_lat=near_lat,
        near_lon=near_lon,
        radius_km=radius_km,
    )

    # Victims only ever see their own requests, regardless of filters above.
    if current_user.role == UserRole.victim:
        results = [r for r in results if r.victim_id == current_user.user_id]

    return results


@router.get("/{request_id}", response_model=RequestDetailOut)
def get_request(
    request_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    request = _get_request_or_404(db, request_id)
    _assert_can_view(request, current_user)
    return request


@router.put("/{request_id}", response_model=RequestOut)
def update_request(
    request_id: str,
    payload: RequestUpdate,
    current_user: User = Depends(require_role(UserRole.victim)),
    db: Session = Depends(get_db),
):
    request = _get_request_or_404(db, request_id)
    if request.victim_id != current_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="You can only edit your own requests"
        )
    if request.status not in _EDITABLE_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This request has already been accepted and can no longer be edited",
        )

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(request, field, value)

    db.commit()
    db.refresh(request)
    return request


@router.delete("/{request_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_request(
    request_id: str,
    current_user: User = Depends(require_role(UserRole.victim)),
    db: Session = Depends(get_db),
):
    request = _get_request_or_404(db, request_id)
    if request.victim_id != current_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only delete your own requests",
        )
    if request.status not in _EDITABLE_STATUSES:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This request has already been accepted and can no longer be deleted",
        )

    db.delete(request)
    db.commit()
    return None


@router.post("/{request_id}/accept", response_model=RequestOut)
def accept_request(
    request_id: str,
    current_user: User = Depends(require_role(UserRole.rescuer)),
    db: Session = Depends(get_db),
):
    request = _get_request_or_404(db, request_id)
    if request.assigned_rescuer_id is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This request has already been accepted by another rescuer",
        )
    if request.status == RequestStatus.resolved:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="This request has already been resolved"
        )
    return request_service.accept_request(db, request, rescuer_id=current_user.user_id)


@router.post("/{request_id}/status", response_model=RequestOut)
def change_status(
    request_id: str,
    payload: RequestStatusUpdate,
    current_user: User = Depends(require_role(UserRole.rescuer)),
    db: Session = Depends(get_db),
):
    request = _get_request_or_404(db, request_id)
    if request.assigned_rescuer_id != current_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the rescuer assigned to this request can update its status",
        )
    return request_service.update_status(
        db, request, payload.status, changed_by=current_user.user_id, note=payload.note
    )


@router.post("/{request_id}/resolve", response_model=RequestOut)
def resolve_request(
    request_id: str,
    current_user: User = Depends(require_role(UserRole.rescuer)),
    db: Session = Depends(get_db),
):
    request = _get_request_or_404(db, request_id)
    if request.assigned_rescuer_id != current_user.user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the rescuer assigned to this request can resolve it",
        )
    return request_service.resolve_request(db, request, resolved_by=current_user.user_id)


# --- Media ----------------------------------------------------------------


@router.post(
    "/{request_id}/media", response_model=MediaOut, status_code=status.HTTP_201_CREATED
)
async def upload_media(
    request_id: str,
    media_type: MediaType,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    request = _get_request_or_404(db, request_id)
    is_owner = request.victim_id == current_user.user_id
    is_assigned_rescuer = request.assigned_rescuer_id == current_user.user_id
    if not (is_owner or is_assigned_rescuer):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the requesting victim or the assigned rescuer can attach media",
        )

    contents = await file.read()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds the {settings.max_upload_size_mb}MB limit",
        )

    request_dir = os.path.join(settings.upload_dir, request_id)
    os.makedirs(request_dir, exist_ok=True)

    extension = os.path.splitext(file.filename or "")[1]
    stored_filename = f"{uuid.uuid4()}{extension}"
    relative_path = os.path.join(request_id, stored_filename)
    absolute_path = os.path.join(settings.upload_dir, request_id, stored_filename)

    with open(absolute_path, "wb") as out_file:
        out_file.write(contents)

    media = Media(
        request_id=request_id,
        media_type=media_type,
        file_path=relative_path,
        original_filename=file.filename,
        content_type=file.content_type,
        size_bytes=len(contents),
    )
    db.add(media)
    db.commit()
    db.refresh(media)

    return MediaOut(
        media_id=media.media_id,
        request_id=media.request_id,
        media_type=media.media_type,
        original_filename=media.original_filename,
        content_type=media.content_type,
        size_bytes=media.size_bytes,
        uploaded_at=media.uploaded_at,
        url=f"/uploads/{relative_path.replace(os.sep, '/')}",
    )


@router.get("/{request_id}/media", response_model=list[MediaOut])
def list_media(
    request_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    request = _get_request_or_404(db, request_id)
    _assert_can_view(request, current_user)

    items = db.query(Media).filter(Media.request_id == request_id).all()
    return [
        MediaOut(
            media_id=m.media_id,
            request_id=m.request_id,
            media_type=m.media_type,
            original_filename=m.original_filename,
            content_type=m.content_type,
            size_bytes=m.size_bytes,
            uploaded_at=m.uploaded_at,
            url=f"/uploads/{m.file_path.replace(os.sep, '/')}",
        )
        for m in items
    ]
