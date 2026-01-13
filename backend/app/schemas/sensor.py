"""
센서 데이터 관련 스키마
"""
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime


class SensorDataResponse(BaseModel):
    """센서 데이터 응답 스키마"""
    id: int
    robot_id: str
    h2s: float = Field(..., description="황화수소 (ppm)")
    co: float = Field(..., description="일산화탄소 (ppm)")
    o2: float = Field(..., description="산소 (%)")
    co2: float = Field(..., description="이산화탄소 (%)")
    temperature: float = Field(..., description="온도 (°C)")
    humidity: float = Field(..., description="습도 (%)")
    timestamp: datetime
    
    class Config:
        from_attributes = True


class SensorDataList(BaseModel):
    """센서 데이터 목록 응답"""
    items: List[SensorDataResponse]
    total: int
    page: int
    page_size: int
    has_next: bool


class SensorStats(BaseModel):
    """센서 통계 스키마"""
    robot_id: str
    sensor_type: str
    avg: Optional[float]
    min: Optional[float]
    max: Optional[float]
    count: int
    start_time: datetime
    end_time: datetime


class SensorStatsResponse(BaseModel):
    """센서 통계 응답"""
    stats: List[SensorStats]
