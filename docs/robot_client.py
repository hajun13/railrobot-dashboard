"""
탄천 레일로봇 - WebSocket 클라이언트
백엔드 서버와 연결하여 센서 데이터 전송 및 제어 명령 수신
"""

import asyncio
import websockets
import json
from datetime import datetime
from typing import Optional

class RobotWebSocketClient:
    """로봇 WebSocket 클라이언트"""
    
    def __init__(self, robot_id: str, server_url: str):
        """
        Args:
            robot_id: 로봇 ID (예: "ROBOT-001")
            server_url: 서버 주소 (예: "ws://192.168.1.100:8000")
        """
        self.robot_id = robot_id
        self.server_url = server_url
        self.websocket: Optional[websockets.WebSocketClientProtocol] = None
        self.running = False
    
    async def connect(self):
        """서버에 연결"""
        uri = f"{self.server_url}/ws/robot/{self.robot_id}"
        
        try:
            self.websocket = await websockets.connect(uri)
            self.running = True
            print(f"✅ 로봇 {self.robot_id} 서버 연결 성공: {uri}")
            
            # 메시지 수신 태스크 시작
            await asyncio.gather(
                self.receive_messages(),
                self.send_periodic_data()
            )
            
        except Exception as e:
            print(f"❌ 연결 실패: {e}")
            self.running = False
    
    async def receive_messages(self):
        """서버로부터 메시지 수신"""
        try:
            async for message in self.websocket:
                data = json.loads(message)
                await self.handle_message(data)
        except websockets.exceptions.ConnectionClosed:
            print("⚠️ 서버 연결이 끊어졌습니다")
            self.running = False
        except Exception as e:
            print(f"❌ 메시지 수신 오류: {e}")
    
    async def handle_message(self, data: dict):
        """수신한 메시지 처리"""
        msg_type = data.get("type")
        
        print(f"📩 메시지 수신: {msg_type}")
        
        if msg_type == "control":
            await self.handle_control_command(data)
        elif msg_type == "ptz_control":
            await self.handle_ptz_command(data)
        else:
            print(f"⚠️ 알 수 없는 메시지 타입: {msg_type}")
    
    async def handle_control_command(self, data: dict):
        """제어 명령 처리"""
        command = data.get("command")
        command_value = data.get("command_value")
        
        print(f"🎮 제어 명령: {command} (값: {command_value})")
        
        # TODO: 실제 로봇 제어 로직 구현
        # 예: self.robot_controller.execute(command, command_value)
        
        # 제어 완료 응답 전송
        await self.send_control_response(command, "success", "명령 실행 완료")
    
    async def handle_ptz_command(self, data: dict):
        """PTZ 카메라 제어 명령 처리"""
        action = data.get("action")
        direction = data.get("direction")
        speed = data.get("speed", 5)
        
        print(f"📹 PTZ 제어: {action} {direction} (속도: {speed})")
        
        # TODO: 실제 카메라 제어 로직 구현
        # 예: self.camera_controller.ptz(action, direction, speed)
        
        # Pan 제어
        if action == "pan":
            if direction == "left":
                print(f"  ← 좌측으로 팬 (속도: {speed})")
                # self.camera.pan_left(speed)
            elif direction == "right":
                print(f"  → 우측으로 팬 (속도: {speed})")
                # self.camera.pan_right(speed)
            elif direction == "stop":
                print(f"  ⏸ 팬 정지")
                # self.camera.pan_stop()
        
        # Tilt 제어
        elif action == "tilt":
            if direction == "up":
                print(f"  ↑ 위로 틸트 (속도: {speed})")
                # self.camera.tilt_up(speed)
            elif direction == "down":
                print(f"  ↓ 아래로 틸트 (속도: {speed})")
                # self.camera.tilt_down(speed)
            elif direction == "stop":
                print(f"  ⏸ 틸트 정지")
                # self.camera.tilt_stop()
        
        # Zoom 제어
        elif action == "zoom":
            if direction == "in":
                print(f"  🔍 줌 인 (속도: {speed})")
                # self.camera.zoom_in(speed)
            elif direction == "out":
                print(f"  🔎 줌 아웃 (속도: {speed})")
                # self.camera.zoom_out(speed)
            elif direction == "stop":
                print(f"  ⏸ 줌 정지")
                # self.camera.zoom_stop()
        
        # Preset
        elif action == "preset" and direction == "home":
            print(f"  🏠 홈 위치로 이동")
            # self.camera.go_home()
    
    async def send_sensor_data(self, h2s: float, co: float, o2: float, 
                               co2: float, temperature: float, humidity: float):
        """센서 데이터 전송"""
        message = {
            "type": "sensor_data",
            "robot_id": self.robot_id,
            "h2s": h2s,
            "co": co,
            "o2": o2,
            "co2": co2,
            "temperature": temperature,
            "humidity": humidity,
            "timestamp": datetime.now().isoformat()
        }
        await self.send_message(message)
    
    async def send_robot_status(self, status: str, battery_level: int, 
                                current_position: float, error_code: int = 0,
                                at_charging_station: bool = False):
        """로봇 상태 전송"""
        message = {
            "type": "robot_status",
            "robot_id": self.robot_id,
            "status": status,
            "battery_level": battery_level,
            "current_position": current_position,
            "error_code": error_code,
            "at_charging_station": at_charging_station,
            "timestamp": datetime.now().isoformat()
        }
        await self.send_message(message)
    
    async def send_alarm(self, alarm_type: str, severity: str, 
                        section_id: int, position: float, description: str,
                        metadata: dict = None):
        """알람 전송"""
        message = {
            "type": "alarm",
            "robot_id": self.robot_id,
            "alarm_type": alarm_type,
            "severity": severity,
            "section_id": section_id,
            "position": position,
            "description": description,
            "alarm_metadata": metadata or {},
            "timestamp": datetime.now().isoformat()
        }
        await self.send_message(message)
    
    async def send_control_response(self, command: str, status: str, 
                                    message: str, response_data: dict = None):
        """제어 응답 전송"""
        response = {
            "type": "control_response",
            "robot_id": self.robot_id,
            "command": command,
            "status": status,
            "message": message,
            "response_data": response_data or {},
            "timestamp": datetime.now().isoformat()
        }
        await self.send_message(response)
    
    async def send_message(self, message: dict):
        """메시지 전송"""
        if self.websocket and not self.websocket.closed:
            try:
                await self.websocket.send(json.dumps(message))
                print(f"📤 메시지 전송: {message['type']}")
            except Exception as e:
                print(f"❌ 메시지 전송 실패: {e}")
    
    async def send_periodic_data(self):
        """주기적으로 센서 데이터 및 상태 전송 (예제)"""
        while self.running:
            try:
                # 센서 데이터 전송 (예시 값)
                await self.send_sensor_data(
                    h2s=5.2,
                    co=15.3,
                    o2=20.5,
                    co2=0.8,
                    temperature=25.3,
                    humidity=65.2
                )
                
                # 로봇 상태 전송 (예시 값)
                await self.send_robot_status(
                    status="이동중",
                    battery_level=85,
                    current_position=45.5,
                    error_code=0,
                    at_charging_station=False
                )
                
                # 5초마다 전송
                await asyncio.sleep(5)
                
            except Exception as e:
                print(f"❌ 주기 데이터 전송 오류: {e}")
                break
    
    async def disconnect(self):
        """연결 종료"""
        self.running = False
        if self.websocket:
            await self.websocket.close()
            print("🔌 서버 연결 종료")


# 사용 예제
async def main():
    # 로봇 클라이언트 생성
    robot = RobotWebSocketClient(
        robot_id="ROBOT-001",
        server_url="ws://localhost:8000"  # 실제 서버 주소로 변경
    )
    
    try:
        # 서버 연결
        await robot.connect()
    except KeyboardInterrupt:
        print("\n⚠️ 사용자에 의해 중단됨")
    finally:
        await robot.disconnect()


if __name__ == "__main__":
    asyncio.run(main())
