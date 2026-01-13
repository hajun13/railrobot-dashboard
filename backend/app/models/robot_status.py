"""
RobotStatus 모델 - 로봇 상태 정보
"""
from sqlalchemy import Column, BigInteger, String, Integer, Float, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base


class RobotStatus(Base):
    """로봇 상태 테이블"""
    
    __tablename__ = "robot_status"
    
    # 기본 키
    id = Column(BigInteger, primary_key=True, autoincrement=True, comment="자동증가 ID")
    robot_id = Column(String(20), ForeignKey("robots.id"), nullable=False, comment="로봇 ID")
    
    # 상태 정보
    status = Column(String(20), nullable=False, comment="로봇 상태 (충전중/이동중/대기/정지)")
    battery_level = Column(Integer, comment="배터리 잔량 (0-100)")
    current_position = Column(Float, comment="현재 위치 (미터)")
    error_code = Column(Integer, default=0, comment="에러 코드 (0: 정상, 101-105, 201-202)")
    at_charging_station = Column(Boolean, default=False, comment="충전소 여부")
    
    # 타임스탬프
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, comment="기록 시간")
    
    # 관계 설정
    robot = relationship("Robot", back_populates="robot_status")
    
    # 인덱스 설정
    __table_args__ = (
        Index("ix_status_robot_time", "robot_id", "timestamp"),
        {"comment": "로봇 상태 이력"}
    )
    
    def __repr__(self):
        return f"<RobotStatus(robot_id={self.robot_id}, status={self.status}, battery={self.battery_level}%)>"
