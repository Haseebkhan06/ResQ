"""
EmergencyRequest and RequestStatusHistory models.

Requests can originate either directly through the app (source="app") or be
relayed in over BLE and later synced through /api/sync/requests
(source="ble"). `sync_status` tracks whether a BLE-originated request has
been reconciled with the backend yet.
"""
import enum
import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Enum, Float, ForeignKey, String, Text
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class RequestPriority(str, enum.Enum):
    critical = "Critical"
    high = "High"
    medium = "Medium"


class RequestCategory(str, enum.Enum):
    medical = "Medical"
    rescue = "Rescue"
    food = "Food"
    water = "Water"
    shelter = "Shelter"
    other = "Other"


class RequestStatus(str, enum.Enum):
    created = "Created"
    transmitted = "Transmitted"
    received = "Received"
    accepted = "Accepted"
    in_progress = "In Progress"
    resolved = "Resolved"


class SyncStatus(str, enum.Enum):
    local_only = "local_only"  # created directly against the backend, nothing to sync
    pending = "pending"  # received via BLE relay, not yet reconciled
    synced = "synced"  # reconciled with the backend


class RequestSource(str, enum.Enum):
    app = "app"
    ble = "ble"


class EmergencyRequest(Base):
    __tablename__ = "emergency_requests"

    request_id = Column(String, primary_key=True, default=_uuid)
    victim_id = Column(String, ForeignKey("users.user_id"), nullable=False)

    category = Column(Enum(RequestCategory), nullable=False, default=RequestCategory.other)
    priority = Column(Enum(RequestPriority), nullable=False, default=RequestPriority.medium)
    description = Column(Text, nullable=True)

    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    status = Column(Enum(RequestStatus), nullable=False, default=RequestStatus.created)
    assigned_rescuer_id = Column(String, ForeignKey("users.user_id"), nullable=True)

    # BLE synchronization metadata
    source = Column(Enum(RequestSource), nullable=False, default=RequestSource.app)
    device_id = Column(String, nullable=True)  # originating BLE device, if any
    sync_status = Column(Enum(SyncStatus), nullable=False, default=SyncStatus.local_only)

    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    victim = relationship("User", back_populates="requests_made", foreign_keys=[victim_id])
    assigned_rescuer = relationship(
        "User", back_populates="requests_assigned", foreign_keys=[assigned_rescuer_id]
    )
    status_history = relationship(
        "RequestStatusHistory",
        back_populates="request",
        cascade="all, delete-orphan",
        order_by="RequestStatusHistory.changed_at",
    )
    media_items = relationship(
        "Media", back_populates="request", cascade="all, delete-orphan"
    )


class RequestStatusHistory(Base):
    __tablename__ = "request_status_history"

    id = Column(String, primary_key=True, default=_uuid)
    request_id = Column(String, ForeignKey("emergency_requests.request_id"), nullable=False)
    status = Column(Enum(RequestStatus), nullable=False)
    changed_by = Column(String, ForeignKey("users.user_id"), nullable=True)
    note = Column(String, nullable=True)
    changed_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    request = relationship("EmergencyRequest", back_populates="status_history")
