import uuid
from datetime import datetime

from pydantic import BaseModel, Field


class ChatSessionResponse(BaseModel):
    id: uuid.UUID
    title: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ChatMessageResponse(BaseModel):
    id: uuid.UUID
    session_id: uuid.UUID
    role: str
    content: str | None = None
    tool_calls: dict | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class SendMessageRequest(BaseModel):
    content: str


class RenameSessionRequest(BaseModel):
    title: str = Field(min_length=1, max_length=256)
