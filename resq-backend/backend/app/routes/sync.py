from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.schemas.request import SyncRequestBatch, SyncResponse
from app.services.auth_service import get_current_user
from app.services.sync_service import sync_requests

router = APIRouter(prefix="/api/sync", tags=["sync"])


@router.post("/requests", response_model=SyncResponse)
def sync_ble_requests(
    payload: SyncRequestBatch,
    # Any authenticated user (victim or rescuer) can submit a sync batch —
    # in practice this will usually be whichever device first regains
    # connectivity after relaying requests over BLE.
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = sync_requests(db, payload.requests)
    return SyncResponse(results=results)
