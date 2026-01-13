"""
ControlLog 모델 - 제어 명령 로그
"""
from sqlalchemy import Column, BigInteger, String, DateTime, ForeignKey, Index
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from app.database import Base


class ControlLog(Base):
    """제어 로그 테이블"""
    
    __tablename__ = "control_logs"
    
    # 기본 키
    id = Column(BigInteger, primary_key=True, autoincrement=True, comment="자동증가 ID")
    robot_id = Column(String(20), ForeignKey("robots.id"), nullable=False, comment="로봇 ID")
    
    # 제어 정보
    command = Column(String(20), nullable=False, comment="명령어 (forward/backward/stop/goto)")
    command_value = Column(JSONB, comment="명령 파라미터 (JSON)")
    status = Column(String(20), nullable=False, comment="실행 상태 (success/failed/timeout)")
    response = Column(JSONB, comment="로봇 응답 (JSON)")
    
    # 타임스탬프
    executed_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, comment="실행 시간")
    
    # 관계 설정
    robot = relationship("Robot", back_populates="control_logs")
    
    # 인덱스 설정
    __table_args__ = (
        Index("ix_control_robot_time", "robot_id", "executed_at"),
        {"comment": "제어 명령 이력"}
    )
    
    def __repr__(self):
        return f"<ControlLog(robot_id={self.robot_id}, command={self.command}, status={self.status})>"
