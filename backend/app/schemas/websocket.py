"""
WebSocket 메시지 스키마 정의
"""
from pydantic import BaseModel, Field
from typing import Optional, Any
from datetime import datetime


# ============= 센서 데이터 메시지 =============
class SensorDataMessage(BaseModel):
    """센서 데이터 메시지"""
    type: str = "sensor_data"
    robot_id: str
    h2s: float = Field(..., description="황화수소 (ppm)")
    co: float = Field(..., description="일산화탄소 (ppm)")
    o2: float = Field(..., description="산소 (%)")
    co2: float = Field(..., description="이산화탄소 (%)")
    temperature: float = Field(..., description="온도 (°C)")
    humidity: float = Field(..., description="습도 (%)")
    timestamp: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "type": "sensor_data",
                "robot_id": "ROBOT-001",
                "h2s": 5.2,
                "co": 15.3,
                "o2": 20.5,
                "co2": 0.8,
                "temperature": 25.3,
                "humidity": 65.2,
                "timestamp": "2026-01-06T10:30:00"
            }
        }


# ============= 로봇 상태 메시지 =============
class RobotStatusMessage(BaseModel):
    """로봇 상태 메시지"""
    type: str = "robot_status"
    robot_id: str
    status: str = Field(..., description="충전중/이동중/대기/정지")
    battery_level: int = Field(..., ge=0, le=100, description="배터리 잔량 (%)")
    current_position: float = Field(..., description="현재 위치 (m)")
    error_code: int = Field(default=0, description="에러 코드")
    at_charging_station: bool = Field(default=False, description="충전소 위치 여부")
    timestamp: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "type": "robot_status",
                "robot_id": "ROBOT-001",
                "status": "이동중",
                "battery_level": 85,
                "current_position": 45.5,
                "error_code": 0,
                "at_charging_station": False,
                "timestamp": "2026-01-06T10:30:00"
            }
        }


# ============= AI 알람 메시지 =============
class AlarmMessage(BaseModel):
    """AI 알람 메시지"""
    type: str = "alarm"
    robot_id: str
    alarm_type: str = Field(..., description="안전모/화재/LED")
    severity: str = Field(..., description="경고/심각")
    section_id: int = Field(..., description="발생 구간")
    position: float = Field(..., description="발생 위치 (m)")
    description: str = Field(..., description="알람 설명")
    alarm_metadata: Optional[dict] = Field(default=None, description="추가 정보")
    timestamp: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "type": "alarm",
                "robot_id": "ROBOT-001",
                "alarm_type": "안전모",
                "severity": "경고",
                "section_id": 1,
                "position": 45.5,
                "description": "작업자 안전모 미착용 감지",
                "alarm_metadata": {
                    "confidence": 0.95,
                    "detection_count": 3
                },
                "timestamp": "2026-01-06T10:30:00"
            }
        }


# ============= 제어 명령 메시지 =============
class ControlCommandMessage(BaseModel):
    """제어 명령 메시지"""
    type: str = "control"
    robot_id: str
    command: str = Field(..., description="forward/backward/stop/goto/speed/return/goback")
    command_value: Optional[Any] = Field(default=None, description="명령 파라미터")
    timestamp: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "type": "control",
                "robot_id": "ROBOT-001",
                "command": "goto",
                "command_value": 50.0,
                "timestamp": "2026-01-06T10:30:00"
            }
        }


# ============= 제어 응답 메시지 =============
class ControlResponseMessage(BaseModel):
    """제어 응답 메시지"""
    type: str = "control_response"
    robot_id: str
    command: str
    status: str = Field(..., description="success/failed/timeout")
    message: Optional[str] = None
    response_data: Optional[dict] = None
    timestamp: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "type": "control_response",
                "robot_id": "ROBOT-001",
                "command": "goto",
                "status": "success",
                "message": "위치 이동 완료",
                "response_data": {
                    "target_position": 50.0,
                    "actual_position": 50.1,
                    "duration": 15.3
                },
                "timestamp": "2026-01-06T10:30:15"
            }
        }


# ============= 카메라 제어 메시지 =============
class CameraControlMessage(BaseModel):
    """카메라 제어 메시지"""
    type: str = "camera_control"
    robot_id: str
    action: str = Field(..., description="pan/tilt/zoom/home")
    value: Optional[float] = Field(default=None, description="제어 값")
    timestamp: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "type": "camera_control",
                "robot_id": "ROBOT-001",
                "action": "pan",
                "value": 45.0,
                "timestamp": "2026-01-06T10:30:00"
            }
        }


# ============= 연결 상태 메시지 =============
class ConnectionStatusMessage(BaseModel):
    """연결 상태 메시지"""
    type: str = "connection_status"
    robot_id: Optional[str] = None
    status: str = Field(..., description="connected/disconnected")
    timestamp: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "type": "connection_status",
                "robot_id": "ROBOT-001",
                "status": "connected",
                "timestamp": "2026-01-06T10:30:00"
            }
        }



# ============= PTZ 제어 메시지 =============
class PTZControlMessage(BaseModel):
    """PTZ 제어 메시지"""
    type: str = "ptz_control"
    robot_id: str
    action: str = Field(..., description="pan/tilt/zoom/preset")
    direction: str = Field(..., description="left/right/up/down/in/out/home/stop")
    speed: Optional[int] = Field(default=5, ge=1, le=10, description="속도 (1-10)")
    timestamp: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "type": "ptz_control",
                "robot_id": "ROBOT-001",
                "action": "pan",
                "direction": "left",
                "speed": 5,
                "timestamp": "2026-01-06T10:30:00"
            }
        }


# ============= 에러 메시지 =============
class ErrorMessage(BaseModel):
    """에러 메시지"""
    type: str = "error"
    error_code: int
    message: str
    details: Optional[dict] = None
    timestamp: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "type": "error",
                "error_code": 400,
                "message": "잘못된 명령 형식",
                "details": {
                    "received_command": "invalid_cmd"
                },
                "timestamp": "2026-01-06T10:30:00"
            }
        }
