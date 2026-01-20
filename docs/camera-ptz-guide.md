# 카메라 PTZ 기능 연결 가이드

탄천 레일로봇 대시보드의 카메라 PTZ(Pan-Tilt-Zoom) 기능 연결 및 통합 가이드입니다.

## 📋 목차

1. [개요](#개요)
2. [시스템 아키텍처](#시스템-아키텍처)
3. [백엔드 구현](#백엔드-구현)
4. [프론트엔드 구현](#프론트엔드-구현)
5. [통신 프로토콜](#통신-프로토콜)
6. [실제 하드웨어 연결](#실제-하드웨어-연결)
7. [테스트 및 검증](#테스트-및-검증)

---

## 개요

### PTZ 기능이란?

PTZ는 카메라의 다음 세 가지 제어 기능을 의미합니다:

- **Pan (좌우 회전)**: 카메라를 좌우로 회전
- **Tilt (상하 회전)**: 카메라를 상하로 회전
- **Zoom (확대/축소)**: 카메라 렌즈의 줌 인/아웃

### 현재 구현 상태

✅ **완료된 부분**:

- WebSocket 기반 실시간 통신 인프라
- PTZ 제어 메시지 스키마 정의
- 프론트엔드 UI 컨트롤 구현
- 백엔드 메시지 핸들러 구현

⚠️ **추가 구현 필요**:

- 실제 카메라 하드웨어와의 연동
- 카메라 제어 드라이버/SDK 통합
- 로봇 펌웨어와의 통신 로직

---

## 시스템 아키텍처

```mermaid
graph LR
    A[프론트엔드 UI] -->|WebSocket| B[백엔드 서버]
    B -->|WebSocket| C[로봇 클라이언트]
    C -->|Serial/TCP| D[카메라 컨트롤러]
    D -->|제어 신호| E[PTZ 카메라]

    E -->|비디오 스트림| F[스트리밍 서버]
    F -->|RTSP/HTTP| A
```

### 데이터 흐름

1. **제어 명령 흐름** (사용자 → 카메라):

   ```
   프론트엔드 UI → WebSocket Manager → 백엔드 서버 → 로봇 WebSocket → 로봇 펌웨어 → 카메라
   ```

2. **비디오 스트림 흐름** (카메라 → 사용자):
   ```
   카메라 → 스트리밍 서버 → 프론트엔드 (별도 경로)
   ```

---

## 백엔드 구현

### 1. WebSocket 메시지 스키마

파일: [`backend/app/schemas/websocket.py`](file:///Users/hajun/workspace/company/tancheon-railrobot/backend/app/schemas/websocket.py#L188-L208)

```python
class PTZControlMessage(BaseModel):
    """PTZ 제어 메시지"""
    type: str = "ptz_control"
    robot_id: str
    action: str = Field(..., description="pan/tilt/zoom/preset")
    direction: str = Field(..., description="left/right/up/down/in/out/home/stop")
    speed: Optional[int] = Field(default=5, ge=1, le=10, description="속도 (1-10)")
    timestamp: Optional[str] = None
```

**메시지 예시**:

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

### 2. WebSocket 핸들러

파일: [`backend/app/websocket/robot.py`](file:///Users/hajun/workspace/company/tancheon-railrobot/backend/app/websocket/robot.py#L227-L243)

현재 구현된 핸들러:

```python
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
```

### 3. 실제 하드웨어 연동 구현 (추가 필요)

`handle_ptz_control` 함수에 실제 카메라 제어 로직을 추가해야 합니다:

```python
async def handle_ptz_control(data: dict, robot_id: str, db: AsyncSession):
    """PTZ 제어 처리"""
    try:
        ptz_msg = PTZControlMessage(**data)

        logger.info(f"PTZ 제어 명령: {robot_id} - {ptz_msg.action} {ptz_msg.direction} (속도: {ptz_msg.speed})")

        # ✅ 실제 로봇으로 명령 전송
        robot_ws = manager.get_robot_connection(robot_id)
        if robot_ws:
            await robot_ws.send_json(ptz_msg.model_dump())
            logger.info(f"PTZ 명령을 로봇 {robot_id}로 전송 완료")
        else:
            logger.warning(f"로봇 {robot_id}이 연결되어 있지 않습니다")
            # 에러 메시지를 클라이언트에 전송
            error_msg = ErrorMessage(
                error_code=404,
                message=f"로봇 {robot_id}이 연결되어 있지 않습니다",
                timestamp=datetime.now().isoformat()
            )
            await manager.broadcast_to_clients(error_msg.model_dump())

        # 모든 클라이언트에게 브로드캐스트 (UI 업데이트용)
        ptz_msg.timestamp = datetime.now().isoformat()
        await manager.broadcast_to_clients(ptz_msg.model_dump())

    except Exception as e:
        logger.error(f"PTZ 제어 처리 오류: {e}")
```

### 4. WebSocket Manager 확장 (필요시)

`backend/app/websocket/manager.py`에 로봇 연결 관리 메서드 추가:

```python
class ConnectionManager:
    def __init__(self):
        self.robot_connections: Dict[str, WebSocket] = {}
        self.client_connections: List[WebSocket] = []

    async def connect_robot(self, robot_id: str, websocket: WebSocket):
        """로봇 연결 등록"""
        await websocket.accept()
        self.robot_connections[robot_id] = websocket
        logger.info(f"로봇 {robot_id} 연결됨")

    def disconnect_robot(self, robot_id: str):
        """로봇 연결 해제"""
        if robot_id in self.robot_connections:
            del self.robot_connections[robot_id]
            logger.info(f"로봇 {robot_id} 연결 해제됨")

    def get_robot_connection(self, robot_id: str) -> Optional[WebSocket]:
        """로봇 WebSocket 연결 가져오기"""
        return self.robot_connections.get(robot_id)
```

---

## 프론트엔드 구현

### 1. TypeScript 타입 정의

파일: `frontend/src/shared/types/api.types.ts`

```typescript
export interface WSPTZControlMessage {
  type: "ptz_control";
  robot_id: string;
  action: "pan" | "tilt" | "zoom" | "preset";
  direction: "left" | "right" | "up" | "down" | "in" | "out" | "home" | "stop";
  speed?: number;
  timestamp?: string;
}
```

### 2. WebSocket Manager

파일: [`frontend/src/shared/services/websocket-manager.ts`](file:///Users/hajun/workspace/company/tancheon-railrobot/frontend/src/shared/services/websocket-manager.ts#L64-L75)

PTZ 메시지 전송 기능:

```typescript
send(message: WSControlMessage | WSPTZControlMessage): void {
  if (this.ws?.readyState === WebSocket.OPEN) {
    try {
      this.ws.send(JSON.stringify(message));
      console.log('Message sent:', message);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  } else {
    console.warn('WebSocket is not connected. Cannot send message.');
  }
}
```

### 3. React Hook

파일: [`frontend/src/shared/hooks/use-robot-data.ts`](file:///Users/hajun/workspace/company/tancheon-railrobot/frontend/src/shared/hooks/use-robot-data.ts#L174-L188)

PTZ 명령 전송 함수:

```typescript
const sendPTZCommand = useCallback(
  (
    robotId: string,
    action: "pan" | "tilt" | "zoom" | "preset",
    direction:
      | "left"
      | "right"
      | "up"
      | "down"
      | "in"
      | "out"
      | "home"
      | "stop",
    speed: number = 5,
  ) => {
    sendMessage({
      type: "ptz_control",
      robot_id: robotId,
      action,
      direction,
      speed,
    });
  },
  [sendMessage],
);
```

### 4. UI 컴포넌트

파일: [`frontend/src/widgets/camera-monitor/ui/CameraMonitor.tsx`](file:///Users/hajun/workspace/company/tancheon-railrobot/frontend/src/widgets/camera-monitor/ui/CameraMonitor.tsx#L26-L34)

PTZ 컨트롤 UI:

```typescript
const handlePTZ = (
  action: "pan" | "tilt" | "zoom",
  direction: "left" | "right" | "up" | "down" | "in" | "out",
  speed: number = 5,
) => {
  if (!currentRobotId) return;
  sendPTZCommand(currentRobotId, action, direction, speed);
};

const handleStop = (action: "pan" | "tilt" | "zoom") => {
  if (!currentRobotId) return;
  sendPTZCommand(currentRobotId, action, "stop");
};
```

UI 버튼 예시:

```tsx
{
  /* Pan/Tilt 컨트롤 */
}
<Button
  onMouseDown={() => handlePTZ("tilt", "up")}
  onMouseUp={() => handleStop("tilt")}
>
  ▲
</Button>;

{
  /* Zoom 컨트롤 */
}
<Button
  onMouseDown={() => handlePTZ("zoom", "in")}
  onMouseUp={() => handleStop("zoom")}
>
  ＋
</Button>;
```

---

## 통신 프로토콜

### 1. 클라이언트 → 백엔드 → 로봇

**엔드포인트**: `ws://localhost:8000/ws/client`

**메시지 형식**:

```json
{
  "type": "ptz_control",
  "robot_id": "ROBOT-001",
  "action": "pan",
  "direction": "left",
  "speed": 5
}
```

### 2. 지원되는 명령어

#### Pan (좌우 회전)

```json
{
  "action": "pan",
  "direction": "left" | "right" | "stop"
}
```

#### Tilt (상하 회전)

```json
{
  "action": "tilt",
  "direction": "up" | "down" | "stop"
}
```

#### Zoom (확대/축소)

```json
{
  "action": "zoom",
  "direction": "in" | "out" | "stop"
}
```

#### Preset (사전 설정 위치)

```json
{
  "action": "preset",
  "direction": "home"
}
```

### 3. 속도 제어

- **범위**: 1 ~ 10
- **기본값**: 5
- **의미**: 숫자가 클수록 빠른 동작

---

## 실제 하드웨어 연결

### 1. 로봇 측 구현 (Python 예시)

로봇/임베디드 시스템에서 WebSocket 클라이언트를 구현하여 백엔드와 연결:

```python
import asyncio
import websockets
import json
from camera_controller import PTZCamera  # 카메라 제어 라이브러리

class RobotWebSocketClient:
    def __init__(self, robot_id: str, server_url: str):
        self.robot_id = robot_id
        self.server_url = server_url
        self.camera = PTZCamera()  # 카메라 컨트롤러 초기화

    async def connect(self):
        """백엔드 서버에 연결"""
        uri = f"{self.server_url}/ws/robot/{self.robot_id}"

        async with websockets.connect(uri) as websocket:
            print(f"로봇 {self.robot_id} 연결됨")

            # 메시지 수신 대기
            async for message in websocket:
                await self.handle_message(json.loads(message))

    async def handle_message(self, data: dict):
        """백엔드로부터 받은 메시지 처리"""
        msg_type = data.get("type")

        if msg_type == "ptz_control":
            await self.handle_ptz_command(data)

    async def handle_ptz_command(self, data: dict):
        """PTZ 제어 명령 실행"""
        action = data.get("action")
        direction = data.get("direction")
        speed = data.get("speed", 5)

        print(f"PTZ 명령 수신: {action} {direction} (속도: {speed})")

        # 실제 카메라 제어
        if action == "pan":
            if direction == "left":
                self.camera.pan_left(speed)
            elif direction == "right":
                self.camera.pan_right(speed)
            elif direction == "stop":
                self.camera.pan_stop()

        elif action == "tilt":
            if direction == "up":
                self.camera.tilt_up(speed)
            elif direction == "down":
                self.camera.tilt_down(speed)
            elif direction == "stop":
                self.camera.tilt_stop()

        elif action == "zoom":
            if direction == "in":
                self.camera.zoom_in(speed)
            elif direction == "out":
                self.camera.zoom_out(speed)
            elif direction == "stop":
                self.camera.zoom_stop()

        elif action == "preset" and direction == "home":
            self.camera.go_home()

# 실행
if __name__ == "__main__":
    client = RobotWebSocketClient(
        robot_id="ROBOT-001",
        server_url="ws://your-server-ip:8000"
    )
    asyncio.run(client.connect())
```

### 2. 카메라 컨트롤러 구현

카메라 제조사별 SDK/프로토콜에 따라 구현이 달라집니다.

#### ONVIF 프로토콜 사용 예시

```python
from onvif import ONVIFCamera

class PTZCamera:
    def __init__(self, ip: str, port: int, user: str, password: str):
        self.camera = ONVIFCamera(ip, port, user, password)
        self.ptz = self.camera.create_ptz_service()
        self.media = self.camera.create_media_service()

        # 미디어 프로파일 가져오기
        self.media_profile = self.media.GetProfiles()[0]

    def pan_left(self, speed: int):
        """좌측으로 팬"""
        request = self.ptz.create_type('ContinuousMove')
        request.ProfileToken = self.media_profile.token
        request.Velocity = {
            'PanTilt': {'x': -speed / 10.0, 'y': 0},
            'Zoom': {'x': 0}
        }
        self.ptz.ContinuousMove(request)

    def pan_right(self, speed: int):
        """우측으로 팬"""
        request = self.ptz.create_type('ContinuousMove')
        request.ProfileToken = self.media_profile.token
        request.Velocity = {
            'PanTilt': {'x': speed / 10.0, 'y': 0},
            'Zoom': {'x': 0}
        }
        self.ptz.ContinuousMove(request)

    def tilt_up(self, speed: int):
        """위로 틸트"""
        request = self.ptz.create_type('ContinuousMove')
        request.ProfileToken = self.media_profile.token
        request.Velocity = {
            'PanTilt': {'x': 0, 'y': speed / 10.0},
            'Zoom': {'x': 0}
        }
        self.ptz.ContinuousMove(request)

    def tilt_down(self, speed: int):
        """아래로 틸트"""
        request = self.ptz.create_type('ContinuousMove')
        request.ProfileToken = self.media_profile.token
        request.Velocity = {
            'PanTilt': {'x': 0, 'y': -speed / 10.0},
            'Zoom': {'x': 0}
        }
        self.ptz.ContinuousMove(request)

    def zoom_in(self, speed: int):
        """줌 인"""
        request = self.ptz.create_type('ContinuousMove')
        request.ProfileToken = self.media_profile.token
        request.Velocity = {
            'PanTilt': {'x': 0, 'y': 0},
            'Zoom': {'x': speed / 10.0}
        }
        self.ptz.ContinuousMove(request)

    def zoom_out(self, speed: int):
        """줌 아웃"""
        request = self.ptz.create_type('ContinuousMove')
        request.ProfileToken = self.media_profile.token
        request.Velocity = {
            'PanTilt': {'x': 0, 'y': 0},
            'Zoom': {'x': -speed / 10.0}
        }
        self.ptz.ContinuousMove(request)

    def pan_stop(self):
        """팬 정지"""
        self.ptz.Stop({'ProfileToken': self.media_profile.token})

    def tilt_stop(self):
        """틸트 정지"""
        self.ptz.Stop({'ProfileToken': self.media_profile.token})

    def zoom_stop(self):
        """줌 정지"""
        self.ptz.Stop({'ProfileToken': self.media_profile.token})

    def go_home(self):
        """홈 위치로 이동"""
        request = self.ptz.create_type('GotoHomePosition')
        request.ProfileToken = self.media_profile.token
        self.ptz.GotoHomePosition(request)
```

#### Serial 통신 사용 예시 (PELCO-D 프로토콜)

```python
import serial

class PTZCamera:
    def __init__(self, port: str = '/dev/ttyUSB0', baudrate: int = 9600):
        self.ser = serial.Serial(port, baudrate, timeout=1)
        self.camera_address = 0x01  # 카메라 주소

    def _send_command(self, command: bytes):
        """PELCO-D 명령 전송"""
        self.ser.write(command)

    def _pelco_d_command(self, cmd1: int, cmd2: int, data1: int, data2: int):
        """PELCO-D 프로토콜 명령 생성"""
        sync = 0xFF
        addr = self.camera_address
        checksum = (addr + cmd1 + cmd2 + data1 + data2) % 256
        return bytes([sync, addr, cmd1, cmd2, data1, data2, checksum])

    def pan_left(self, speed: int):
        """좌측으로 팬 (속도: 0x00 ~ 0x3F)"""
        speed_hex = int(speed * 6.3)  # 1-10 -> 0x00-0x3F
        cmd = self._pelco_d_command(0x00, 0x04, speed_hex, 0x00)
        self._send_command(cmd)

    def pan_right(self, speed: int):
        """우측으로 팬"""
        speed_hex = int(speed * 6.3)
        cmd = self._pelco_d_command(0x00, 0x02, speed_hex, 0x00)
        self._send_command(cmd)

    def tilt_up(self, speed: int):
        """위로 틸트"""
        speed_hex = int(speed * 6.3)
        cmd = self._pelco_d_command(0x00, 0x08, 0x00, speed_hex)
        self._send_command(cmd)

    def tilt_down(self, speed: int):
        """아래로 틸트"""
        speed_hex = int(speed * 6.3)
        cmd = self._pelco_d_command(0x00, 0x10, 0x00, speed_hex)
        self._send_command(cmd)

    def zoom_in(self, speed: int):
        """줌 인"""
        cmd = self._pelco_d_command(0x00, 0x20, 0x00, 0x00)
        self._send_command(cmd)

    def zoom_out(self, speed: int):
        """줌 아웃"""
        cmd = self._pelco_d_command(0x00, 0x40, 0x00, 0x00)
        self._send_command(cmd)

    def pan_stop(self):
        """팬/틸트 정지"""
        cmd = self._pelco_d_command(0x00, 0x00, 0x00, 0x00)
        self._send_command(cmd)

    def tilt_stop(self):
        """팬/틸트 정지"""
        self.pan_stop()

    def zoom_stop(self):
        """줌 정지"""
        cmd = self._pelco_d_command(0x00, 0x00, 0x00, 0x00)
        self._send_command(cmd)

    def go_home(self):
        """홈 위치로 이동 (프리셋 1)"""
        cmd = self._pelco_d_command(0x00, 0x07, 0x00, 0x01)
        self._send_command(cmd)
```

### 3. 필요한 Python 패키지

```bash
# ONVIF 프로토콜 사용 시
pip install onvif-zeep

# Serial 통신 사용 시
pip install pyserial

# WebSocket 클라이언트
pip install websockets
```

---

## 테스트 및 검증

### 1. 백엔드 테스트

#### WebSocket 연결 테스트 (Python)

```python
import asyncio
import websockets
import json

async def test_ptz_control():
    uri = "ws://localhost:8000/ws/client"

    async with websockets.connect(uri) as websocket:
        # PTZ 명령 전송
        ptz_command = {
            "type": "ptz_control",
            "robot_id": "ROBOT-001",
            "action": "pan",
            "direction": "left",
            "speed": 5
        }

        await websocket.send(json.dumps(ptz_command))
        print(f"명령 전송: {ptz_command}")

        # 응답 대기
        response = await websocket.recv()
        print(f"응답 수신: {response}")

asyncio.run(test_ptz_control())
```

#### cURL을 이용한 REST API 테스트 (해당되는 경우)

```bash
# 로봇 목록 조회
curl http://localhost:8000/api/robots

# 로봇 상세 정보 조회
curl http://localhost:8000/api/robots/ROBOT-001
```

### 2. 프론트엔드 테스트

#### 브라우저 개발자 도구에서 테스트

```javascript
// WebSocket 연결
const ws = new WebSocket("ws://localhost:8000/ws/client");

ws.onopen = () => {
  console.log("WebSocket 연결됨");

  // PTZ 명령 전송
  ws.send(
    JSON.stringify({
      type: "ptz_control",
      robot_id: "ROBOT-001",
      action: "pan",
      direction: "left",
      speed: 5,
    }),
  );
};

ws.onmessage = (event) => {
  console.log("메시지 수신:", JSON.parse(event.data));
};
```

### 3. 통합 테스트 체크리스트

- [ ] 백엔드 서버가 정상적으로 실행되는가?
- [ ] WebSocket 연결이 성공적으로 이루어지는가?
- [ ] 프론트엔드에서 PTZ 버튼 클릭 시 메시지가 전송되는가?
- [ ] 백엔드에서 PTZ 메시지를 정상적으로 수신하는가?
- [ ] 로봇 클라이언트가 백엔드에 연결되는가?
- [ ] 로봇 클라이언트가 PTZ 명령을 수신하는가?
- [ ] 실제 카메라가 명령에 따라 동작하는가?
- [ ] 카메라 스트림이 정상적으로 표시되는가?

### 4. 디버깅 팁

#### 백엔드 로그 확인

```bash
# 백엔드 실행 시 로그 레벨 설정
uvicorn app.main:app --reload --log-level debug
```

#### 프론트엔드 콘솔 로그

[`websocket-manager.ts`](file:///Users/hajun/workspace/company/tancheon-railrobot/frontend/src/shared/services/websocket-manager.ts)에서 이미 로그가 구현되어 있습니다:

- `console.log('Message sent:', message)` - 메시지 전송 확인
- `console.log('WebSocket message received:', message)` - 메시지 수신 확인

#### 네트워크 탭 확인

브라우저 개발자 도구 → Network → WS 탭에서 WebSocket 통신 내역 확인

---

## 추가 고려사항

### 1. 보안

- [ ] WebSocket 연결에 인증 토큰 추가
- [ ] HTTPS/WSS 사용 (프로덕션 환경)
- [ ] 권한 검증 (특정 사용자만 PTZ 제어 가능)

### 2. 성능 최적화

- [ ] PTZ 명령 throttling (과도한 명령 방지)
- [ ] 명령 큐잉 (순차 처리)
- [ ] 타임아웃 설정

### 3. 사용자 경험

- [ ] PTZ 제어 중 시각적 피드백
- [ ] 카메라 위치 프리셋 저장/불러오기
- [ ] 키보드 단축키 지원

### 4. 에러 처리

- [ ] 카메라 연결 실패 시 재시도 로직
- [ ] 명령 실패 시 사용자에게 알림
- [ ] 로봇 연결 끊김 감지 및 재연결

---

## 참고 자료

### 프로젝트 파일

- [백엔드 WebSocket 스키마](file:///Users/hajun/workspace/company/tancheon-railrobot/backend/app/schemas/websocket.py)
- [백엔드 WebSocket 핸들러](file:///Users/hajun/workspace/company/tancheon-railrobot/backend/app/websocket/robot.py)
- [프론트엔드 WebSocket Manager](file:///Users/hajun/workspace/company/tancheon-railrobot/frontend/src/shared/services/websocket-manager.ts)
- [프론트엔드 Robot Data Hook](file:///Users/hajun/workspace/company/tancheon-railrobot/frontend/src/shared/hooks/use-robot-data.ts)
- [카메라 모니터 UI](file:///Users/hajun/workspace/company/tancheon-railrobot/frontend/src/widgets/camera-monitor/ui/CameraMonitor.tsx)

### 외부 문서

- [ONVIF 프로토콜 문서](https://www.onvif.org/specs/DocMap-2.4.2.html)
- [PELCO-D 프로토콜 사양](https://www.commfront.com/pages/pelco-d-protocol-tutorial)
- [WebSocket API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [FastAPI WebSocket 문서](https://fastapi.tiangolo.com/advanced/websockets/)

---

## 문의 및 지원

구현 중 문제가 발생하거나 추가 지원이 필요한 경우:

1. 백엔드 로그 확인 (`backend/logs/`)
2. 프론트엔드 콘솔 로그 확인
3. WebSocket 연결 상태 확인
4. 카메라 하드웨어 연결 상태 확인

**작성일**: 2026-01-21  
**버전**: 1.0.0
