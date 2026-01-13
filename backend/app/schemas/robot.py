"""
로봇 관련 스키마
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class RobotBase(BaseModel):
    """로봇 기본 스키마"""
    id: str = Field(..., description="로봇 ID (ROBOT-001, ROBOT-002)")
    name: str = Field(..., description="로봇 명칭 (1호기, 2호기)")
    section_id: int = Field(..., description="담당 구간")
    rail_type: str = Field(..., description="레일 형태 (직선형, ㄷ자형)")


class RobotResponse(RobotBase):
    """로봇 응답 스키마"""
    created_at: datetime
    
    class Config:
        from_attributes = True


class RobotStatusResponse(BaseModel):
    """로봇 상태 응답 스키마"""
    id: int
    robot_id: str
    status: str
    battery_level: int
    current_position: float
    error_code: int
    at_charging_station: bool
    timestamp: datetime
    
    class Config:
        from_attributes = True


class RobotWithLatestStatus(RobotResponse):
    """로봇 정보 + 최신 상태"""
    latest_status: Optional[RobotStatusResponse] = None
