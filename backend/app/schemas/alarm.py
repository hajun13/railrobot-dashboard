from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Dict, Any
from datetime import datetime

class AlarmBase(BaseModel):
    """알람 기본 스키마"""
    alarm_type: str = Field(..., description="알람 타입")
    severity: str = Field(..., description="심각도")
    section_id: Optional[int] = Field(None, description="구간 ID")
    position: Optional[float] = Field(None, description="위치")
    description: Optional[str] = Field(None, description="설명")
    alarm_metadata: Optional[Dict[str, Any]] = Field(None, description="메타데이터")

class AlarmCreate(AlarmBase):
    """알람 생성 스키마"""
    robot_id: str = Field(..., description="로봇 ID")

class AlarmResponse(AlarmBase):
    """알람 응답 스키마"""
    id: int
    robot_id: str
    is_confirmed: bool
    confirmed_at: Optional[datetime] = None
    confirmed_by: Optional[str] = None
    created_at: datetime
    
    @field_validator('position', mode='before')
    @classmethod
    def convert_position_to_int(cls, v):
        if v is None:
            return 0
        return int(float(v))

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
    confirmed_by: str = Field(..., description="확인자 이름")

class AlarmStats(BaseModel):
    """알람 통계 응답"""
    total: int
    unconfirmed: int
    by_type: Dict[str, int]
    by_severity: Dict[str, int]
    by_robot: Dict[str, int]

class DeleteAlarmsRequest(BaseModel):
    """알람 일괄 삭제 요청"""
    ids: List[int] = Field(default=[], description="삭제할 알람 ID 목록")
    delete_all: bool = Field(default=False, description="전체 삭제 여부")
