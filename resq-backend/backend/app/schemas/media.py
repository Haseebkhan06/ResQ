from datetime import datetime
from typing import Optional

from pydantic import BaseModel

from app.models.media import MediaType


class MediaOut(BaseModel):
    media_id: str
    request_id: str
    media_type: MediaType
    original_filename: Optional[str]
    content_type: Optional[str]
    size_bytes: Optional[int]
    uploaded_at: datetime
    url: str  # relative URL the client can GET to fetch the file

    model_config = {"from_attributes": True}
