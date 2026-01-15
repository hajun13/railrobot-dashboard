"""
로봇 시뮬레이터
ROBOT-001을 시뮬레이션하여 센서 데이터와 상태를 WebSocket으로 전송
"""
import asyncio
import websockets
import json
import random
from datetime import datetime


ROBOT_ID = "ROBOT-001"
WS_URL = "ws://localhost:8000/ws/robot/ROBOT-001"


class RobotSimulator:
    def __init__(self):
        self.robot_id = ROBOT_ID
        self.position = 0.0  # 현재 위치 (m)
        self.battery = 100  # 배터리 (%)
        self.status = "대기"  # 상태
        self.at_charging_station = True
        self.error_code = 0
        self.max_position = 100.0  # 최대 이동 거리
        
        self.ws = None
        self.is_running = False
        
    async def connect(self):
        """WebSocket 연결"""
        print(f"🤖 로봇 {self.robot_id} 시뮬레이터 시작")
        print(f"📡 서버 연결 중: {WS_URL}")
        
        try:
            self.ws = await websockets.connect(WS_URL)
            self.is_running = True
            print("✅ 서버 연결 성공!")
            return True
        except Exception as e:
            print(f"❌ 연결 실패: {e}")
            return False
    
    async def disconnect(self):
        """WebSocket 연결 해제"""
        if self.ws:
            await self.ws.close()
            self.is_running = False
            print("🔌 연결 종료")
    
    async def send_sensor_data(self):
        """센서 데이터 전송"""
        # 랜덤한 센서 값 생성 (정상 범위 내)
        data = {
            "type": "sensor_data",
            "robot_id": self.robot_id,
            "h2s": round(random.uniform(0, 5), 2),  # 황화수소 (0-5 ppm)
            "co": round(random.uniform(0, 20), 2),  # 일산화탄소 (0-20 ppm)
            "o2": round(random.uniform(20, 21), 2),  # 산소 (20-21 %)
            "co2": round(random.uniform(0.5, 1.0), 2),  # 이산화탄소 (0.5-1.0 %)
            "temperature": round(random.uniform(20, 28), 2),  # 온도 (20-28 °C)
            "humidity": round(random.uniform(40, 70), 2),  # 습도 (40-70 %)
            "timestamp": datetime.now().isoformat()
        }
        
        await self.ws.send(json.dumps(data))
        print(f"📊 센서 데이터 전송: H2S={data['h2s']}ppm, CO={data['co']}ppm, Temp={data['temperature']}°C")
    
    async def send_status(self):
        """로봇 상태 전송"""
        data = {
            "type": "robot_status",
            "robot_id": self.robot_id,
            "status": self.status,
            "battery_level": self.battery,
            "current_position": round(self.position, 2),
            "error_code": self.error_code,
            "at_charging_station": self.at_charging_station,
            "timestamp": datetime.now().isoformat()
        }
        
        await self.ws.send(json.dumps(data))
        print(f"🔋 상태 전송: {self.status}, 위치={self.position:.1f}m, 배터리={self.battery}%")
    
    async def send_alarm(self, alarm_type="안전모", severity="경고"):
        """알람 전송 (테스트용)"""
        data = {
            "type": "alarm",
            "robot_id": self.robot_id,
            "alarm_type": alarm_type,
            "severity": severity,
            "section_id": 1,
            "position": round(self.position, 2),
            "description": f"{alarm_type} 감지됨 - 테스트 알람",
            "alarm_metadata": {
                "confidence": 0.95,
                "test": True
            },
            "timestamp": datetime.now().isoformat()
        }
        
        await self.ws.send(json.dumps(data))
        print(f"🚨 알람 전송: {alarm_type} ({severity})")
    
    async def handle_control_command(self, command_data):
        """제어 명령 처리"""
        command = command_data.get("command")
        value = command_data.get("command_value")
        
        print(f"🎮 제어 명령 수신: {command} {value if value else ''}")
        
        # 명령에 따른 동작 시뮬레이션
        if command == "forward":
            self.status = "이동중"
            self.at_charging_station = False
            if value:
                self.position = min(self.position + value, self.max_position)
            
        elif command == "backward":
            self.status = "이동중"
            self.at_charging_station = False
            if value:
                self.position = max(self.position - value, 0)
            
        elif command == "stop":
            self.status = "정지"
            
        elif command == "goto":
            self.status = "이동중"
            self.at_charging_station = False
            if value:
                self.position = min(max(value, 0), self.max_position)
            
        elif command == "return":
            self.status = "복귀중"
            self.position = 0
            self.at_charging_station = True
            
        elif command == "speed":
            # 속도 변경은 상태에 반영하지 않음
            pass
        
        # 배터리 소모 시뮬레이션
        if self.status == "이동중" and self.battery > 0:
            self.battery = max(self.battery - 1, 0)
        
        # 충전소에 있으면 충전
        if self.at_charging_station and self.battery < 100:
            self.battery = min(self.battery + 2, 100)
        
        # 제어 응답 전송
        response = {
            "type": "control_response",
            "robot_id": self.robot_id,
            "command": command,
            "status": "success",
            "message": f"{command} 명령 실행 완료",
            "response_data": {
                "position": round(self.position, 2),
                "battery": self.battery
            },
            "timestamp": datetime.now().isoformat()
        }
        
        await self.ws.send(json.dumps(response))
        print(f"✅ 제어 응답 전송: {command} 완료")
    
    async def listen_for_commands(self):
        """서버로부터 제어 명령 수신"""
        try:
            async for message in self.ws:
                data = json.loads(message)
                
                if data.get("type") == "control":
                    await self.handle_control_command(data)
                    # 상태 업데이트 전송
                    await self.send_status()
                    
        except websockets.exceptions.ConnectionClosed:
            print("⚠️ 서버 연결이 끊어졌습니다")
            self.is_running = False
        except Exception as e:
            print(f"❌ 오류 발생: {e}")
            self.is_running = False
    
    async def periodic_data_sender(self):
        """주기적으로 센서 데이터와 상태 전송"""
        while self.is_running:
            try:
                # 센서 데이터 전송 (5초마다)
                await self.send_sensor_data()
                
                # 상태 전송 (5초마다)
                await self.send_status()
                
                # 10% 확률로 테스트 알람 전송
                # if random.random() < 0.1:
                #     alarm_types = ["안전모", "화재", "LED"]
                #     severities = ["경고", "심각"]
                #     await self.send_alarm(
                #         random.choice(alarm_types),
                #         random.choice(severities)
                #     )
                
                await asyncio.sleep(5)  # 5초 대기
                
            except Exception as e:
                print(f"❌ 데이터 전송 오류: {e}")
                break
    
    async def run(self):
        """시뮬레이터 실행"""
        if not await self.connect():
            return
        
        try:
            # 초기 상태 전송
            await self.send_status()
            await self.send_sensor_data()
            
            # 병렬 실행: 명령 수신 + 주기적 데이터 전송
            await asyncio.gather(
                self.listen_for_commands(),
                self.periodic_data_sender()
            )
            
        except KeyboardInterrupt:
            print("\n⏹️ 사용자에 의해 중단됨")
        except Exception as e:
            print(f"❌ 실행 오류: {e}")
        finally:
            await self.disconnect()


async def main():
    print("=" * 50)
    print("🤖 레일로봇 시뮬레이터")
    print("=" * 50)
    print()
    
    simulator = RobotSimulator()
    await simulator.run()


if __name__ == "__main__":
    asyncio.run(main())
