"""
Import every model module here so that:
  1. `Base.metadata.create_all()` in main.py sees every table.
  2. String-based `relationship(...)` references across model files resolve
     correctly regardless of which module gets imported first.
"""
from app.models.user import User, RescuerProfile, RevokedToken, UserRole  # noqa: F401
from app.models.request import (  # noqa: F401
    EmergencyRequest,
    RequestStatusHistory,
    RequestPriority,
    RequestCategory,
    RequestStatus,
    SyncStatus,
    RequestSource,
)
from app.models.media import Media, MediaType  # noqa: F401
