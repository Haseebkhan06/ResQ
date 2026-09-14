from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import RescuerProfile, User, UserRole
from app.schemas.user import RescuerLocationUpdate, RescuerProfileOut, RescuerProfileUpdate
from app.services.auth_service import get_current_user, require_role

router = APIRouter(prefix="/api/rescuers", tags=["rescuers"])


def _get_own_profile(db: Session, user: User) -> RescuerProfile:
    profile = (
        db.query(RescuerProfile).filter(RescuerProfile.rescuer_id == user.user_id).first()
    )
    if profile is None:
        # Defensive: should always exist for a rescuer (created at register
        # time), but create it lazily if it's somehow missing.
        profile = RescuerProfile(rescuer_id=user.user_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


@router.get("/me", response_model=RescuerProfileOut)
def get_my_rescuer_profile(
    current_user: User = Depends(require_role(UserRole.rescuer)),
    db: Session = Depends(get_db),
):
    return _get_own_profile(db, current_user)


@router.put("/me", response_model=RescuerProfileOut)
def update_my_rescuer_profile(
    payload: RescuerProfileUpdate,
    current_user: User = Depends(require_role(UserRole.rescuer)),
    db: Session = Depends(get_db),
):
    profile = _get_own_profile(db, current_user)

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return profile


@router.post("/location", response_model=RescuerProfileOut)
def update_my_location(
    payload: RescuerLocationUpdate,
    current_user: User = Depends(require_role(UserRole.rescuer)),
    db: Session = Depends(get_db),
):
    profile = _get_own_profile(db, current_user)
    profile.latitude = payload.latitude
    profile.longitude = payload.longitude
    db.commit()
    db.refresh(profile)
    return profile


@router.get("", response_model=list[RescuerProfileOut])
def list_available_rescuers(db: Session = Depends(get_db)):
    """
    Lightweight roster endpoint — useful for a coordinator view or future
    BLE-relay planning. Only exposes location/availability, not full user
    records.
    """
    return db.query(RescuerProfile).filter(RescuerProfile.is_available.is_(True)).all()
