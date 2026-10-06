"""
Business logic for emergency requests: creation, filtering, status
transitions, and keeping RequestStatusHistory in sync with every change so
the full lifecycle of a request can be reconstructed later.
"""
import math
from typing import Optional

from sqlalchemy.orm import Session

from app.models.request import (
    EmergencyRequest,
    RequestStatus,
    RequestStatusHistory,
    RequestSource,
    SyncStatus,
)


def _log_status_change(
    db: Session,
    request: EmergencyRequest,
    status: RequestStatus,
    changed_by: Optional[str],
    note: Optional[str] = None,
) -> None:
    db.add(
        RequestStatusHistory(
            request_id=request.request_id,
            status=status,
            changed_by=changed_by,
            note=note,
        )
    )


def create_request(
    db: Session,
    *,
    victim_id: str,
    category,
    priority,
    description: Optional[str],
    latitude: float,
    longitude: float,
    source: RequestSource = RequestSource.app,
    device_id: Optional[str] = None,
    sync_status: SyncStatus = SyncStatus.local_only,
    request_id: Optional[str] = None,
) -> EmergencyRequest:
    kwargs = dict(
        victim_id=victim_id,
        category=category,
        priority=priority,
        description=description,
        latitude=latitude,
        longitude=longitude,
        status=RequestStatus.created,
        source=source,
        device_id=device_id,
        sync_status=sync_status,
    )
    if request_id:
        kwargs["request_id"] = request_id

    request = EmergencyRequest(**kwargs)
    db.add(request)
    db.flush()  # populate request.request_id before we log against it
    _log_status_change(db, request, RequestStatus.created, changed_by=victim_id)
    db.commit()
    db.refresh(request)
    return request


def update_status(
    db: Session,
    request: EmergencyRequest,
    new_status: RequestStatus,
    changed_by: str,
    note: Optional[str] = None,
) -> EmergencyRequest:
    request.status = new_status
    _log_status_change(db, request, new_status, changed_by=changed_by, note=note)
    db.commit()
    db.refresh(request)
    return request


def accept_request(db: Session, request: EmergencyRequest, rescuer_id: str) -> EmergencyRequest:
    request.assigned_rescuer_id = rescuer_id
    request.status = RequestStatus.accepted
    _log_status_change(db, request, RequestStatus.accepted, changed_by=rescuer_id)
    db.commit()
    db.refresh(request)
    return request


def resolve_request(
    db: Session, request: EmergencyRequest, resolved_by: str, note: Optional[str] = None
) -> EmergencyRequest:
    return update_status(db, request, RequestStatus.resolved, changed_by=resolved_by, note=note)


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Great-circle distance between two lat/lon points, in kilometers."""
    radius_km = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)
    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    return 2 * radius_km * math.asin(math.sqrt(a))


def filter_requests(
    db: Session,
    *,
    priority: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    near_lat: Optional[float] = None,
    near_lon: Optional[float] = None,
    radius_km: Optional[float] = None,
) -> list[EmergencyRequest]:
    query = db.query(EmergencyRequest)

    if priority:
        query = query.filter(EmergencyRequest.priority == priority)
    if category:
        query = query.filter(EmergencyRequest.category == category)
    if status:
        query = query.filter(EmergencyRequest.status == status)

    results = query.order_by(EmergencyRequest.created_at.desc()).all()

    # Nearby-location filtering is done in Python (not SQL) since SQLite has
    # no built-in great-circle distance function, and the prototype's data
    # volume makes this perfectly fine.
    if near_lat is not None and near_lon is not None and radius_km is not None:
        results = [
            r
            for r in results
            if _haversine_km(near_lat, near_lon, r.latitude, r.longitude) <= radius_km
        ]

    return results
