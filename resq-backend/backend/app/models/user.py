"""
User and RescuerProfile models.

A single `users` table holds both victims and rescuers, distinguished by
`role`. Rescuer-specific fields (location, experience, organization,
availability) live in a separate `rescuer_profiles` table so the base user
record stays lean and victim accounts never carry unused rescuer columns.
"""
import enum
import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Enum, Float, ForeignKey, String
from sqlalchemy.orm import relationship

from app.database import Base


def _uuid() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class UserRole(str, enum.Enum):
    victim = "victim"
    rescuer = "rescuer"


class User(Base):
    __tablename__ = "users"

    user_id = Column(String, primary_key=True, default=_uuid)
    full_name = Column(String, nullable=False)
    phone = Column(String, nullable=True, index=True)
    email = Column(String, nullable=False, unique=True, index=True)
    password_hash = Column(String, nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.victim)
    created_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)

    rescuer_profile = relationship(
        "RescuerProfile",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    requests_made = relationship(
        "EmergencyRequest",
        back_populates="victim",
        foreign_keys="EmergencyRequest.victim_id",
    )
    requests_assigned = relationship(
        "EmergencyRequest",
        back_populates="assigned_rescuer",
        foreign_keys="EmergencyRequest.assigned_rescuer_id",
    )


class RescuerProfile(Base):
    __tablename__ = "rescuer_profiles"

    rescuer_id = Column(String, ForeignKey("users.user_id"), primary_key=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    experience = Column(String, nullable=True)
    organization = Column(String, nullable=True)
    is_available = Column(Boolean, nullable=False, default=False)
    updated_at = Column(DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)

    user = relationship("User", back_populates="rescuer_profile")


class RevokedToken(Base):
    """
    Minimal JWT blacklist so /api/auth/logout can actually invalidate a
    token, rather than being a no-op (JWTs are stateless by default).
    """

    __tablename__ = "revoked_tokens"

    jti = Column(String, primary_key=True)
    revoked_at = Column(DateTime(timezone=True), default=_utcnow, nullable=False)
