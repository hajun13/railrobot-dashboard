"""
Alarm 모델 - AI 알람 정보
"""
from sqlalchemy import Column, BigInteger, String, Integer, Float, Text, Boolean, DateTime, ForeignKey, Index
from sqlalchemy.sql import func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from app.database import Base


class Alarm(Base):
    """AI 알람 테이블"""
    
    __tablename__ = "alarms"
    
    # 기본 키
    id = Column(BigInteger, primary_key=True, autoincrement=True, comment="자동증가 ID")
    robot_id = Column(String(20), ForeignKey("robots.id"), nullable=False, comment="로봇 ID")
    
    # 알람 정보
    alarm_type = Column(String(50), nullable=False, comment="알람 타입 (안전모/화재/LED)")
    severity = Column(String(20), nullable=False, comment="심각도 (경고/심각)")
    section_id = Column(Integer, comment="발생 구간")
    position = Column(Float, comment="발생 위치 (미터)")
    description = Column(Text, comment="알람 설명")
    alarm_metadata = Column(JSONB, comment="추가 정보 (JSON)")
    
    # 확인 상태
    is_confirmed = Column(Boolean, default=False, nullable=False, comment="확인 여부")
    confirmed_at = Column(DateTime(timezone=True), comment="확인 시간")
    confirmed_by = Column(String(100), comment="확인자")
    
    # 타임스탬프
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, comment="생성 시간")
    
    # 관계 설정
    robot = relationship("Robot", back_populates="alarms")
    
    # 인덱스 설정 (미확인 알람 빠른 조회)
    __table_args__ = (
        Index("ix_alarm_unconfirmed", "is_confirmed", "created_at", 
              postgresql_where=Column("is_confirmed") == False),
        Index("ix_alarm_robot_time", "robot_id", "created_at"),
        {"comment": "AI 알람 이력"}
    )
    
    def __repr__(self):
        return f"<Alarm(robot_id={self.robot_id}, type={self.alarm_type}, confirmed={self.is_confirmed})>"
