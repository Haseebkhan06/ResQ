"""
Media model.

Images/audio are uploaded separately (multipart) and associated with a
request_id after the fact, rather than being embedded in the request JSON —
see app/routes/requests.py for the upload endpoint.
"""
import enum
import uuid
from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class MediaType(str, enum.Enum):
    image = "image"
    audio = "audio"


class Media(Base):
    __tablename__ = "media"

    media_id = Column(String, primary_key=True, default=_uuid)
    request_id = Column(String, ForeignKey("emergency_requests.request_id"), nullable=False)

    media_type = Column(Enum(MediaType), nullable=False)
    file_path = Column(String, nullable=False)  # path on disk, relative to UPLOAD_DIR
    original_filename = Column(String, nullable=True)
    content_type = Column(String, nullable=True)
    size_bytes = Column(Integer, nullable=True)
    uploaded_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    request = relationship("EmergencyRequest", back_populates="media_items")
