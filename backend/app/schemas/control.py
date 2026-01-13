"""
제어 로그 관련 스키마
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


class ControlLogResponse(BaseModel):
    """제어 로그 응답 스키마"""
    id: int
    robot_id: str
    command: str
    command_value: Optional[Dict[str, Any]] = None
    status: str = Field(..., description="pending/success/failed/timeout")
    response: Optional[Dict[str, Any]] = None
    executed_at: datetime
    
    class Config:
        from_attributes = True


class ControlLogList(BaseModel):
    """제어 로그 목록 응답"""
    items: List[ControlLogResponse]
    total: int
    page: int
    page_size: int
    has_next: bool
