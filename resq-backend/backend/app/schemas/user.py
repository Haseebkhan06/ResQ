from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field

from app.models.user import UserRole


# --- Requests ----------------------------------------------------------------


class UserRegister(BaseModel):
    full_name: str = Field(min_length=1, max_length=120)
    phone: Optional[str] = Field(default=None, max_length=30)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: UserRole = UserRole.victim


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=1, max_length=120)
    phone: Optional[str] = Field(default=None, max_length=30)


class RescuerProfileUpdate(BaseModel):
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    experience: Optional[str] = Field(default=None, max_length=255)
    organization: Optional[str] = Field(default=None, max_length=255)
    is_available: Optional[bool] = None


class RescuerLocationUpdate(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


# --- Responses ----------------------------------------------------------------


class RescuerProfileOut(BaseModel):
    rescuer_id: str
    latitude: Optional[float]
    longitude: Optional[float]
    experience: Optional[str]
    organization: Optional[str]
    is_available: bool
    updated_at: Optional[datetime]

    model_config = {"from_attributes": True}


class UserOut(BaseModel):
    user_id: str
    full_name: str
    phone: Optional[str]
    email: EmailStr
    role: UserRole
    created_at: datetime
    rescuer_profile: Optional[RescuerProfileOut] = None

    model_config = {"from_attributes": True}
