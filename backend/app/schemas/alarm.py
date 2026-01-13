"""
알람 관련 스키마
"""
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime


class AlarmResponse(BaseModel):
    """알람 응답 스키마"""
    id: int
    robot_id: str
    alarm_type: str = Field(..., description="안전모/화재/LED")
    severity: str = Field(..., description="경고/심각")
    section_id: int
    position: float
    description: str
    alarm_metadata: Optional[Dict[str, Any]] = None
    is_confirmed: bool
    confirmed_at: Optional[datetime] = None
    confirmed_by: Optional[str] = None
    created_at: datetime
    
    class Config:
        from_attributes = True


class AlarmList(BaseModel):
    """알람 목록 응답"""
    items: List[AlarmResponse]
    total: int
    page: int
    page_size: int
    has_next: bool


class AlarmConfirmRequest(BaseModel):
    """알람 확인 요청"""
    confirmed_by: str = Field(..., description="확인자 이름/ID")


class AlarmStats(BaseModel):
    """알람 통계"""
    total: int
    unconfirmed: int
    by_type: Dict[str, int]
    by_severity: Dict[str, int]
    by_robot: Dict[str, int]
