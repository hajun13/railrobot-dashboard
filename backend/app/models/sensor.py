"""
SensorData 모델 - 센서 측정 데이터
"""
from sqlalchemy import Column, BigInteger, String, Float, DateTime, ForeignKey, Index
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base


class SensorData(Base):
    """센서 데이터 테이블 (시계열 데이터)"""
    
    __tablename__ = "sensor_data"
    
    # 기본 키
    id = Column(BigInteger, primary_key=True, autoincrement=True, comment="자동증가 ID")
    robot_id = Column(String(20), ForeignKey("robots.id"), nullable=False, comment="로봇 ID")
    
    # 센서 측정값
    h2s = Column(Float, comment="황화수소 농도 (ppm)")
    co = Column(Float, comment="일산화탄소 농도 (ppm)")
    o2 = Column(Float, comment="산소 농도 (%)")
    co2 = Column(Float, comment="이산화탄소 농도 (%)")
    temperature = Column(Float, comment="온도 (°C)")
    humidity = Column(Float, comment="습도 (%)")
    
    # 타임스탬프
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), nullable=False, comment="측정 시간")
    
    # 관계 설정
    robot = relationship("Robot", back_populates="sensor_data")
    
    # 인덱스 설정 (빠른 조회)
    __table_args__ = (
        Index("ix_sensor_robot_time", "robot_id", "timestamp"),
        {"comment": "센서 측정 데이터 (시계열)"}
    )
    
    def __repr__(self):
        return f"<SensorData(robot_id={self.robot_id}, timestamp={self.timestamp})>"
