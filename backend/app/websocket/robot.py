"""
로봇 WebSocket 엔드포인트
로봇에서 센서 데이터, 상태, 알람을 수신하고
제어 명령을 로봇으로 전송
"""
from fastapi import WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
import logging
import json

from app.websocket.manager import manager
from app.database import get_db
from app.models.sensor import SensorData
from app.models.robot_status import RobotStatus
from app.models.alarm import Alarm
from app.models.control_log import ControlLog
from app.schemas.websocket import (
    SensorDataMessage,
    RobotStatusMessage,
    AlarmMessage,
    ControlResponseMessage,
    PTZControlMessage,
    ErrorMessage
)

logger = logging.getLogger(__name__)


async def handle_robot_websocket(
    websocket: WebSocket,
    robot_id: str,
    db: AsyncSession
):
    """
    로봇 WebSocket 핸들러
    
    Args:
        websocket: WebSocket 연결
        robot_id: 로봇 ID (ROBOT-001, ROBOT-002)
        db: 데이터베이스 세션
    """
    # 로봇 연결
    await manager.connect_robot(robot_id, websocket)
    
    try:
        while True:
            # 로봇으로부터 메시지 수신
            data = await websocket.receive_json()
            message_type = data.get("type")
            
            logger.debug(f"로봇 {robot_id}로부터 메시지 수신: {message_type}")
            
            # 메시지 타입별 처리
            if message_type == "sensor_data":
                await handle_sensor_data(data, robot_id, db)
                
            elif message_type == "robot_status":
                await handle_robot_status(data, robot_id, db)
                
            elif message_type == "alarm":
                await handle_alarm(data, robot_id, db)
                
            elif message_type == "control_response":
                await handle_control_response(data, robot_id, db)

            elif message_type == "ptz_control":
                await handle_ptz_control(data, robot_id, db)
                
            else:
                logger.warning(f"알 수 없는 메시지 타입: {message_type}")
                
    except WebSocketDisconnect:
        logger.info(f"로봇 {robot_id} WebSocket 연결 해제")
        manager.disconnect_robot(robot_id)
        
        # 모든 클라이언트에게 로봇 연결 해제 알림
        await manager.broadcast_to_clients({
            "type": "robot_disconnected",
            "robot_id": robot_id,
            "timestamp": datetime.now().isoformat()
        })
        
    except Exception as e:
        logger.error(f"로봇 {robot_id} WebSocket 에러: {e}")
        manager.disconnect_robot(robot_id)
        
        # 에러 메시지 전송 (가능하면)
        try:
            error_msg = ErrorMessage(
                error_code=500,
                message="서버 내부 오류",
                details={"error": str(e)},
                timestamp=datetime.now().isoformat()
            )
            await websocket.send_json(error_msg.model_dump())
        except:
            pass


async def handle_sensor_data(data: dict, robot_id: str, db: AsyncSession):
    """센서 데이터 처리"""
    try:
        # 메시지 검증 (robot_id는 이미 data에 포함되어 있음)
        sensor_msg = SensorDataMessage(**data)
        
        # 데이터베이스에 저장
        sensor_data = SensorData(
            robot_id=robot_id,
            h2s=sensor_msg.h2s,
            co=sensor_msg.co,
            o2=sensor_msg.o2,
            co2=sensor_msg.co2,
            temperature=sensor_msg.temperature,
            humidity=sensor_msg.humidity,
            timestamp=datetime.now()
        )
        db.add(sensor_data)
        await db.commit()
        
        logger.debug(f"센서 데이터 저장 완료: {robot_id}")
        
        # 모든 클라이언트에게 브로드캐스트
        sensor_msg.timestamp = datetime.now().isoformat()
        await manager.broadcast_to_clients(sensor_msg.model_dump())
        
    except Exception as e:
        logger.error(f"센서 데이터 처리 오류: {e}")
        await db.rollback()


async def handle_robot_status(data: dict, robot_id: str, db: AsyncSession):
    """로봇 상태 처리"""
    try:
        # 메시지 검증 (robot_id는 이미 data에 포함되어 있음)
        status_msg = RobotStatusMessage(**data)
        
        # 데이터베이스에 저장
        robot_status = RobotStatus(
            robot_id=robot_id,
            status=status_msg.status,
            battery_level=status_msg.battery_level,
            current_position=status_msg.current_position,
            error_code=status_msg.error_code,
            at_charging_station=status_msg.at_charging_station,
            timestamp=datetime.now()
        )
        db.add(robot_status)
        await db.commit()
        
        logger.debug(f"로봇 상태 저장 완료: {robot_id}")
        
        # 모든 클라이언트에게 브로드캐스트
        status_msg.timestamp = datetime.now().isoformat()
        await manager.broadcast_to_clients(status_msg.model_dump())
        
    except Exception as e:
        logger.error(f"로봇 상태 처리 오류: {e}")
        await db.rollback()


async def handle_alarm(data: dict, robot_id: str, db: AsyncSession):
    """AI 알람 처리"""
    try:
        # 메시지 검증 (robot_id는 이미 data에 포함되어 있음)
        alarm_msg = AlarmMessage(**data)
        
        # 데이터베이스에 저장
        alarm = Alarm(
            robot_id=robot_id,
            alarm_type=alarm_msg.alarm_type,
            severity=alarm_msg.severity,
            section_id=alarm_msg.section_id,
            position=alarm_msg.position,
            description=alarm_msg.description,
            alarm_metadata=alarm_msg.alarm_metadata,
            is_confirmed=False,
            created_at=datetime.now()
        )
        db.add(alarm)
        await db.commit()
        
        logger.info(f"알람 저장 완료: {robot_id} - {alarm_msg.alarm_type} ({alarm_msg.severity})")
        
        # 모든 클라이언트에게 브로드캐스트 (중요!)
        alarm_msg.timestamp = datetime.now().isoformat()
        await manager.broadcast_to_clients(alarm_msg.model_dump())
        
    except Exception as e:
        logger.error(f"알람 처리 오류: {e}")
        await db.rollback()


async def handle_control_response(data: dict, robot_id: str, db: AsyncSession):
    """제어 응답 처리"""
    try:
        # 메시지 검증 (robot_id는 이미 data에 포함되어 있음)
        response_msg = ControlResponseMessage(**data)
        
        # 제어 로그 업데이트 (가장 최근 로그 찾기)
        from sqlalchemy import select, desc
        
        stmt = select(ControlLog).where(
            ControlLog.robot_id == robot_id,
            ControlLog.command == response_msg.command,
            ControlLog.status == "pending"
        ).order_by(desc(ControlLog.executed_at)).limit(1)
        
        result = await db.execute(stmt)
        control_log = result.scalar_one_or_none()
        
        if control_log:
            control_log.status = response_msg.status
            control_log.response = response_msg.response_data
            await db.commit()
            logger.debug(f"제어 로그 업데이트 완료: {robot_id} - {response_msg.command}")
        
        # 모든 클라이언트에게 브로드캐스트
        response_msg.timestamp = datetime.now().isoformat()
        await manager.broadcast_to_clients(response_msg.model_dump())
        
    except Exception as e:
        logger.error(f"제어 응답 처리 오류: {e}")
        await db.rollback()


async def handle_ptz_control(data: dict, robot_id: str, db: AsyncSession):
    """PTZ 제어 처리"""
    try:
        # 메시지 검증
        ptz_msg = PTZControlMessage(**data)
        
        logger.info(f"PTZ 제어 명령: {robot_id} - {ptz_msg.action} {ptz_msg.direction} (속도: {ptz_msg.speed})")
        
        # 실제 로봇으로 명령 전송 로직이 여기에 들어갑니다.
        # 현재는 시뮬레이션/더미 처리: 모든 클라이언트에게 브로드캐스트하여 UI에 반영
        
        ptz_msg.timestamp = datetime.now().isoformat()
        await manager.broadcast_to_clients(ptz_msg.model_dump())
        
    except Exception as e:
        logger.error(f"PTZ 제어 처리 오류: {e}")
