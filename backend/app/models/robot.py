"""
Robot 모델 - 로봇 기본 정보
"""
from sqlalchemy import Column, String, Integer, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base


class Robot(Base):
    """로봇 마스터 테이블"""
    
    __tablename__ = "robots"
    
    # 기본 정보
    id = Column(String(20), primary_key=True, comment="로봇 ID (예: ROBOT-001)")
    name = Column(String(50), nullable=False, comment="로봇 이름 (예: 1호기)")
    section_id = Column(Integer, nullable=False, comment="담당 구간 (1 or 2)")
    rail_type = Column(String(20), nullable=False, comment="레일 형태 (직선형/ㄷ자형)")
    
    # 타임스탬프
    created_at = Column(DateTime(timezone=True), server_default=func.now(), comment="생성 시간")
    
    # 관계 설정
    sensor_data = relationship("SensorData", back_populates="robot", cascade="all, delete-orphan")
    robot_status = relationship("RobotStatus", back_populates="robot", cascade="all, delete-orphan")
    alarms = relationship("Alarm", back_populates="robot", cascade="all, delete-orphan")
    control_logs = relationship("ControlLog", back_populates="robot", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Robot(id={self.id}, name={self.name}, section={self.section_id})>"
