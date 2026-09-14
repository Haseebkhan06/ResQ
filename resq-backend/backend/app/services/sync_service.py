"""
Synchronization logic for requests relayed over BLE.

The core guarantee: submitting the same `request_id` more than once (which
will happen naturally with BLE relay/rebroadcast) must never create
duplicate rows. Each item is reconciled independently so one bad item in a
batch doesn't fail the whole sync.
"""
from sqlalchemy.orm import Session

from app.models.request import EmergencyRequest, RequestSource, SyncStatus
from app.models.user import User
from app.schemas.request import SyncRequestItem, SyncResultItem
from app.services import request_service


def sync_single_request(db: Session, item: SyncRequestItem) -> SyncResultItem:
    existing = (
        db.query(EmergencyRequest)
        .filter(EmergencyRequest.request_id == item.request_id)
        .first()
    )
    if existing:
        # Idempotent: a repeated BLE transmission of a request we already
        # have is not an error, it's expected. We don't overwrite existing
        # data with a possibly-stale relayed copy.
        return SyncResultItem(
            request_id=item.request_id,
            outcome="duplicate_ignored",
            detail="Request already exists on the backend; no changes made.",
        )

    victim = db.query(User).filter(User.user_id == item.victim_id).first()
    if victim is None:
        return SyncResultItem(
            request_id=item.request_id,
            outcome="error",
            detail=f"victim_id '{item.victim_id}' does not exist on the backend.",
        )

    request_service.create_request(
        db,
        victim_id=item.victim_id,
        category=item.category,
        priority=item.priority,
        description=item.description,
        latitude=item.latitude,
        longitude=item.longitude,
        source=RequestSource.ble,
        device_id=item.device_id,
        sync_status=SyncStatus.synced,
        request_id=item.request_id,
    )
    return SyncResultItem(request_id=item.request_id, outcome="created")


def sync_requests(db: Session, items: list[SyncRequestItem]) -> list[SyncResultItem]:
    return [sync_single_request(db, item) for item in items]
