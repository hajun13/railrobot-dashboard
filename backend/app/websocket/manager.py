"""
WebSocket 연결 관리자
로봇과 클라이언트의 WebSocket 연결을 관리하는 클래스
"""
from typing import Dict, List
from fastapi import WebSocket
import json
import logging

logger = logging.getLogger(__name__)


class ConnectionManager:
    """WebSocket 연결을 관리하는 클래스"""

    def __init__(self):
        # 로봇 연결: {robot_id: WebSocket}
        self.robot_connections: Dict[str, WebSocket] = {}
        
        # 클라이언트 연결: [WebSocket, WebSocket, ...]
        self.client_connections: List[WebSocket] = []

    async def connect_robot(self, robot_id: str, websocket: WebSocket):
        """로봇 WebSocket 연결"""
        await websocket.accept()
        self.robot_connections[robot_id] = websocket
        logger.info(f"로봇 {robot_id} 연결됨")
        
        # 모든 클라이언트에게 로봇 연결 알림
        await self.broadcast_to_clients({
            "type": "robot_connected",
            "robot_id": robot_id,
            "timestamp": self._get_timestamp()
        })

    def disconnect_robot(self, robot_id: str):
        """로봇 WebSocket 연결 해제"""
        if robot_id in self.robot_connections:
            del self.robot_connections[robot_id]
            logger.info(f"로봇 {robot_id} 연결 해제됨")

    async def connect_client(self, websocket: WebSocket):
        """클라이언트 WebSocket 연결"""
        await websocket.accept()
        self.client_connections.append(websocket)
        logger.info(f"클라이언트 연결됨 (총 {len(self.client_connections)}명)")
        
        # 현재 연결된 로봇 목록 전송
        await websocket.send_json({
            "type": "connected_robots",
            "robots": list(self.robot_connections.keys()),
            "timestamp": self._get_timestamp()
        })

    def disconnect_client(self, websocket: WebSocket):
        """클라이언트 WebSocket 연결 해제"""
        if websocket in self.client_connections:
            self.client_connections.remove(websocket)
            logger.info(f"클라이언트 연결 해제됨 (총 {len(self.client_connections)}명)")

    async def send_to_robot(self, robot_id: str, message: dict):
        """특정 로봇에게 메시지 전송"""
        if robot_id in self.robot_connections:
            try:
                await self.robot_connections[robot_id].send_json(message)
                logger.debug(f"로봇 {robot_id}에게 메시지 전송: {message.get('type')}")
                return True
            except Exception as e:
                logger.error(f"로봇 {robot_id}에게 메시지 전송 실패: {e}")
                return False
        else:
            logger.warning(f"로봇 {robot_id} 연결되지 않음")
            return False

    async def broadcast_to_clients(self, message: dict):
        """모든 클라이언트에게 메시지 브로드캐스트"""
        disconnected_clients = []
        
        for client in self.client_connections:
            try:
                await client.send_json(message)
            except Exception as e:
                logger.error(f"클라이언트에게 메시지 전송 실패: {e}")
                disconnected_clients.append(client)
        
        # 연결이 끊긴 클라이언트 제거
        for client in disconnected_clients:
            self.disconnect_client(client)
        
        if self.client_connections:
            logger.debug(f"{len(self.client_connections)}명의 클라이언트에게 브로드캐스트: {message.get('type')}")

    async def send_to_client(self, websocket: WebSocket, message: dict):
        """특정 클라이언트에게 메시지 전송"""
        try:
            await websocket.send_json(message)
            return True
        except Exception as e:
            logger.error(f"클라이언트에게 메시지 전송 실패: {e}")
            return False

    def is_robot_connected(self, robot_id: str) -> bool:
        """로봇 연결 상태 확인"""
        return robot_id in self.robot_connections

    def get_connected_robots(self) -> List[str]:
        """연결된 로봇 목록 반환"""
        return list(self.robot_connections.keys())

    def get_client_count(self) -> int:
        """연결된 클라이언트 수 반환"""
        return len(self.client_connections)

    @staticmethod
    def _get_timestamp() -> str:
        """현재 시간을 ISO 형식으로 반환"""
        from datetime import datetime
        return datetime.now().isoformat()


# 전역 ConnectionManager 인스턴스
manager = ConnectionManager()
