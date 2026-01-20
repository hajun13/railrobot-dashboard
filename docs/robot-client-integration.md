# 로봇 클라이언트 - 서버 연동 가이드

탄천 레일로봇 대시보드 백엔드 서버와 로봇 클라이언트 간 WebSocket 연동 가이드입니다.

## 📋 목차

1. [연결 개요](#연결-개요)
2. [WebSocket 연결 방법](#websocket-연결-방법)
3. [메시지 프로토콜](#메시지-프로토콜)
4. [PTZ 카메라 제어](#ptz-카메라-제어)
5. [구현 예제 코드](#구현-예제-코드)

---

## 연결 개요

### 시스템 구조

```
로봇 클라이언트 ←→ WebSocket ←→ 백엔드 서버 ←→ WebSocket ←→ 프론트엔드 대시보드
```

### 연결 정보

- **WebSocket URL**: `ws://[서버IP]:8000/ws/robot/{robot_id}`
- **로봇 ID 형식**: `ROBOT-001`, `ROBOT-002` 등
- **프로토콜**: WebSocket (JSON 메시지)

### 통신 방향

1. **로봇 → 서버** (데이터 전송):
   - 센서 데이터 (`sensor_data`)
   - 로봇 상태 (`robot_status`)
   - AI 알람 (`alarm`)
   - 제어 응답 (`control_response`)

2. **서버 → 로봇** (명령 수신):
   - 제어 명령 (`control`)
   - PTZ 카메라 제어 (`ptz_control`)

---

## WebSocket 연결 방법

### 연결 URL 형식

```
ws://[서버IP]:8000/ws/robot/ROBOT-001
```

예시:

- 로컬 테스트: `ws://localhost:8000/ws/robot/ROBOT-001`
- 실제 서버: `ws://192.168.1.100:8000/ws/robot/ROBOT-001`

### 연결 절차

1. WebSocket 클라이언트 생성
2. 서버에 연결
3. 메시지 수신 대기 (비동기)
4. 주기적으로 센서 데이터 및 상태 전송
5. 제어 명령 수신 시 처리

---

## 메시지 프로토콜

모든 메시지는 **JSON 형식**입니다.

### 1. 센서 데이터 전송 (로봇 → 서버)

```json
{
  "type": "sensor_data",
  "robot_id": "ROBOT-001",
  "h2s": 5.2,
  "co": 15.3,
  "o2": 20.5,
  "co2": 0.8,
  "temperature": 25.3,
  "humidity": 65.2,
  "timestamp": "2026-01-21T08:40:00"
}
```

**필드 설명**:

- `h2s`: 황화수소 (ppm)
- `co`: 일산화탄소 (ppm)
- `o2`: 산소 (%)
- `co2`: 이산화탄소 (%)
- `temperature`: 온도 (°C)
- `humidity`: 습도 (%)

### 2. 로봇 상태 전송 (로봇 → 서버)

```json
{
  "type": "robot_status",
  "robot_id": "ROBOT-001",
  "status": "이동중",
  "battery_level": 85,
  "current_position": 45.5,
  "error_code": 0,
  "at_charging_station": false,
  "timestamp": "2026-01-21T08:40:00"
}
```

**필드 설명**:

- `status`: "충전중" | "이동중" | "대기" | "정지"
- `battery_level`: 배터리 잔량 (0-100)
- `current_position`: 현재 위치 (미터)
- `error_code`: 에러 코드 (0 = 정상)
- `at_charging_station`: 충전소 위치 여부

### 3. AI 알람 전송 (로봇 → 서버)

```json
{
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
  "timestamp": "2026-01-21T08:40:00"
}
```

**필드 설명**:

- `alarm_type`: "안전모" | "화재" | "LED"
- `severity`: "경고" | "심각"
- `section_id`: 발생 구간 번호
- `position`: 발생 위치 (미터)

### 4. 제어 명령 수신 (서버 → 로봇)

```json
{
  "type": "control",
  "robot_id": "ROBOT-001",
  "command": "goto",
  "command_value": 50.0,
  "timestamp": "2026-01-21T08:40:00"
}
```

**지원 명령어**:

- `forward`: 전진
- `backward`: 후진
- `stop`: 정지
- `goto`: 특정 위치로 이동 (command_value = 목표 위치)
- `speed`: 속도 변경 (command_value = 속도 값)
- `return`: 충전소로 복귀
- `goback`: 출발지로 복귀

### 5. 제어 응답 전송 (로봇 → 서버)

```json
{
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
  "timestamp": "2026-01-21T08:40:15"
}
```

**status 값**:

- `success`: 성공
- `failed`: 실패
- `timeout`: 타임아웃

---

## PTZ 카메라 제어

### PTZ 제어 명령 수신 (서버 → 로봇)

```json
{
  "type": "ptz_control",
  "robot_id": "ROBOT-001",
  "action": "pan",
  "direction": "left",
  "speed": 5,
  "timestamp": "2026-01-21T08:40:00"
}
```

### 지원되는 PTZ 명령

#### 1. Pan (좌우 회전)

```json
{
  "action": "pan",
  "direction": "left", // "left" | "right" | "stop"
  "speed": 5 // 1-10
}
```

#### 2. Tilt (상하 회전)

```json
{
  "action": "tilt",
  "direction": "up", // "up" | "down" | "stop"
  "speed": 5
}
```

#### 3. Zoom (확대/축소)

```json
{
  "action": "zoom",
  "direction": "in", // "in" | "out" | "stop"
  "speed": 5
}
```

#### 4. Preset (홈 위치)

```json
{
  "action": "preset",
  "direction": "home"
}
```

### PTZ 명령 처리 흐름

1. 서버로부터 `ptz_control` 메시지 수신
2. `action`과 `direction` 확인
3. 카메라 하드웨어로 제어 신호 전송
4. (선택) 제어 결과를 `control_response`로 응답

---

## 구현 예제 코드

### Python 구현 예제

```python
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
```

### 필요한 Python 패키지

```bash
pip install websockets
```

---

## 테스트 방법

### 1. 로컬 테스트

```bash
# 백엔드 서버 실행 (서버 측)
cd backend
uvicorn app.main:app --reload

# 로봇 클라이언트 실행 (로봇 측)
python robot_client.py
```

### 2. 연결 확인

로봇 클라이언트 실행 시 다음과 같은 로그가 출력되어야 합니다:

```
✅ 로봇 ROBOT-001 서버 연결 성공: ws://localhost:8000/ws/robot/ROBOT-001
📤 메시지 전송: sensor_data
📤 메시지 전송: robot_status
```

### 3. PTZ 제어 테스트

프론트엔드 대시보드에서 PTZ 버튼을 클릭하면 로봇 클라이언트에서 다음과 같은 로그가 출력됩니다:

```
📩 메시지 수신: ptz_control
📹 PTZ 제어: pan left (속도: 5)
  ← 좌측으로 팬 (속도: 5)
```

---

## 주의사항

1. **로봇 ID**: 각 로봇은 고유한 ID를 가져야 합니다 (`ROBOT-001`, `ROBOT-002` 등)
2. **재연결**: 네트워크 끊김 시 자동 재연결 로직 구현 권장
3. **타임스탬프**: 모든 메시지에 ISO 8601 형식의 타임스탬프 포함
4. **에러 처리**: 제어 실패 시 `control_response`로 실패 상태 전송

---

## 문의

구현 중 문제가 발생하면 백엔드 개발팀에 문의하세요.

**작성일**: 2026-01-21  
**버전**: 1.0.0
