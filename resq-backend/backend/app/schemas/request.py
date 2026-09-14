from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field

from app.models.request import (
    RequestCategory,
    RequestPriority,
    RequestStatus,
    RequestSource,
    SyncStatus,
)


# --- Requests ----------------------------------------------------------------


class RequestCreate(BaseModel):
    category: RequestCategory
    priority: RequestPriority
    description: Optional[str] = Field(default=None, max_length=2000)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class RequestUpdate(BaseModel):
    category: Optional[RequestCategory] = None
    priority: Optional[RequestPriority] = None
    description: Optional[str] = Field(default=None, max_length=2000)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)


class RequestStatusUpdate(BaseModel):
    status: RequestStatus
    note: Optional[str] = Field(default=None, max_length=500)


# --- BLE sync ----------------------------------------------------------------


class SyncRequestItem(BaseModel):
    """
    A single emergency request as relayed over BLE, submitted for
    reconciliation with the backend. `request_id` is required and used as
    the de-duplication key — it must be generated client-side (e.g. on the
    victim's device when the request is first created offline).
    """

    request_id: str
    device_id: Optional[str] = Field(
        default=None, description="Originating BLE device identifier, if known"
    )
    timestamp: Optional[datetime] = None

    category: RequestCategory
    priority: RequestPriority
    description: Optional[str] = Field(default=None, max_length=2000)
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    victim_id: str


class SyncRequestBatch(BaseModel):
    requests: list[SyncRequestItem]


class SyncResultItem(BaseModel):
    request_id: str
    outcome: str  # "created" | "duplicate_ignored" | "error"
    detail: Optional[str] = None


class SyncResponse(BaseModel):
    results: list[SyncResultItem]


# --- Responses ----------------------------------------------------------------


class RequestStatusHistoryOut(BaseModel):
    status: RequestStatus
    changed_by: Optional[str]
    note: Optional[str]
    changed_at: datetime

    model_config = {"from_attributes": True}


class RequestOut(BaseModel):
    request_id: str
    victim_id: str
    category: RequestCategory
    priority: RequestPriority
    description: Optional[str]
    latitude: float
    longitude: float
    status: RequestStatus
    assigned_rescuer_id: Optional[str]
    source: RequestSource
    device_id: Optional[str]
    sync_status: SyncStatus
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class RequestDetailOut(RequestOut):
    status_history: list[RequestStatusHistoryOut] = []
