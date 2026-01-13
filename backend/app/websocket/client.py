"""
클라이언트 WebSocket 엔드포인트
웹 클라이언트가 실시간 데이터를 수신하고
로봇 제어 명령을 전송
"""
from fastapi import WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
import logging
import json

from app.websocket.manager import manager
from app.database import get_db
from app.models.control_log import ControlLog
from app.schemas.websocket import (
    ControlCommandMessage,
    CameraControlMessage,
    ErrorMessage
)

logger = logging.getLogger(__name__)


async def handle_client_websocket(
    websocket: WebSocket,
    db: AsyncSession
):
    """
    클라이언트 WebSocket 핸들러
    
    Args:
        websocket: WebSocket 연결
        db: 데이터베이스 세션
    """
    # 클라이언트 연결
    await manager.connect_client(websocket)
    
    try:
        while True:
            # 클라이언트로부터 메시지 수신
            data = await websocket.receive_json()
            message_type = data.get("type")
            
            logger.debug(f"클라이언트로부터 메시지 수신: {message_type}")
            
            # 메시지 타입별 처리
            if message_type == "control":
                await handle_control_command(data, websocket, db)
                
            elif message_type == "camera_control":
                await handle_camera_control(data, websocket, db)
                
            elif message_type == "ping":
                # 연결 확인 메시지
                await websocket.send_json({
                    "type": "pong",
                    "timestamp": datetime.now().isoformat()
                })
                
            else:
                logger.warning(f"알 수 없는 메시지 타입: {message_type}")
                error_msg = ErrorMessage(
                    error_code=400,
                    message=f"알 수 없는 메시지 타입: {message_type}",
                    timestamp=datetime.now().isoformat()
                )
                await websocket.send_json(error_msg.model_dump())
                
    except WebSocketDisconnect:
        logger.info("클라이언트 WebSocket 연결 해제")
        manager.disconnect_client(websocket)
        
    except Exception as e:
        logger.error(f"클라이언트 WebSocket 에러: {e}")
        manager.disconnect_client(websocket)
        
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


async def handle_control_command(
    data: dict,
    websocket: WebSocket,
    db: AsyncSession
):
    """제어 명령 처리"""
    try:
        # 메시지 검증
        control_msg = ControlCommandMessage(**data)
        robot_id = control_msg.robot_id
        
        # 로봇 연결 확인
        if not manager.is_robot_connected(robot_id):
            error_msg = ErrorMessage(
                error_code=404,
                message=f"로봇 {robot_id}이(가) 연결되지 않았습니다",
                timestamp=datetime.now().isoformat()
            )
            await websocket.send_json(error_msg.model_dump())
            return
        
        # 제어 로그 저장
        control_log = ControlLog(
            robot_id=robot_id,
            command=control_msg.command,
            command_value={"value": control_msg.command_value} if control_msg.command_value is not None else None,
            status="pending",
            executed_at=datetime.now()
        )
        db.add(control_log)
        await db.commit()
        
        logger.info(f"제어 명령 저장: {robot_id} - {control_msg.command}")
        
        # 로봇에게 제어 명령 전송
        control_msg.timestamp = datetime.now().isoformat()
        success = await manager.send_to_robot(robot_id, control_msg.model_dump())
        
        if success:
            # 클라이언트에게 전송 성공 응답
            await websocket.send_json({
                "type": "control_sent",
                "robot_id": robot_id,
                "command": control_msg.command,
                "status": "sent",
                "timestamp": datetime.now().isoformat()
            })
        else:
            # 전송 실패 시 로그 업데이트
            control_log.status = "failed"
            control_log.response = {"error": "로봇 전송 실패"}
            await db.commit()
            
            error_msg = ErrorMessage(
                error_code=500,
                message=f"로봇 {robot_id}에게 명령 전송 실패",
                timestamp=datetime.now().isoformat()
            )
            await websocket.send_json(error_msg.model_dump())
            
    except Exception as e:
        logger.error(f"제어 명령 처리 오류: {e}")
        await db.rollback()
        
        error_msg = ErrorMessage(
            error_code=500,
            message="제어 명령 처리 중 오류 발생",
            details={"error": str(e)},
            timestamp=datetime.now().isoformat()
        )
        await websocket.send_json(error_msg.model_dump())


async def handle_camera_control(
    data: dict,
    websocket: WebSocket,
    db: AsyncSession
):
    """카메라 제어 처리"""
    try:
        # 메시지 검증
        camera_msg = CameraControlMessage(**data)
        robot_id = camera_msg.robot_id
        
        # 로봇 연결 확인
        if not manager.is_robot_connected(robot_id):
            error_msg = ErrorMessage(
                error_code=404,
                message=f"로봇 {robot_id}이(가) 연결되지 않았습니다",
                timestamp=datetime.now().isoformat()
            )
            await websocket.send_json(error_msg.model_dump())
            return
        
        # 로봇에게 카메라 제어 명령 전송
        camera_msg.timestamp = datetime.now().isoformat()
        success = await manager.send_to_robot(robot_id, camera_msg.model_dump())
        
        if success:
            logger.info(f"카메라 제어 명령 전송: {robot_id} - {camera_msg.action}")
            
            # 클라이언트에게 전송 성공 응답
            await websocket.send_json({
                "type": "camera_control_sent",
                "robot_id": robot_id,
                "action": camera_msg.action,
                "status": "sent",
                "timestamp": datetime.now().isoformat()
            })
        else:
            error_msg = ErrorMessage(
                error_code=500,
                message=f"로봇 {robot_id}에게 카메라 제어 명령 전송 실패",
                timestamp=datetime.now().isoformat()
            )
            await websocket.send_json(error_msg.model_dump())
            
    except Exception as e:
        logger.error(f"카메라 제어 처리 오류: {e}")
        
        error_msg = ErrorMessage(
            error_code=500,
            message="카메라 제어 처리 중 오류 발생",
            details={"error": str(e)},
            timestamp=datetime.now().isoformat()
        )
        await websocket.send_json(error_msg.model_dump())
