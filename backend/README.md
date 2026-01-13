# 레일로봇 관제 시스템 백엔드

2대의 레일로봇을 실시간으로 모니터링하고 제어하는 웹 기반 관제 시스템의 백엔드 API 서버입니다.

## 🚀 주요 기능

### 실시간 WebSocket 통신
- **로봇 WebSocket** (`/ws/robot/{robot_id}`): 센서 데이터, 로봇 상태, AI 알람 수신
- **클라이언트 WebSocket** (`/ws/client`): 실시간 데이터 브로드캐스트, 제어 명령 전송

### REST API
- **로봇 관리** (`/api/robots`): 로봇 정보 및 상태 조회
- **센서 데이터** (`/api/sensors`): 환경 센서 데이터 조회 및 통계
- **알람 관리** (`/api/alarms`): AI 알람 조회, 확인 처리, 통계
- **제어 로그** (`/api/controls`): 로봇 제어 이력 조회

## 🛠️ 기술 스택

- **언어**: Python 3.11
- **프레임워크**: FastAPI
- **데이터베이스**: PostgreSQL 15
- **ORM**: SQLAlchemy 2.0 (비동기)
- **마이그레이션**: Alembic
- **패키지 관리**: uv
- **컨테이너**: Docker, Docker Compose

## 📦 설치 및 실행

### 1. 저장소 클론 및 디렉토리 이동
```bash
cd ~/workspace/company/tancheon-railrobot/backend
```

### 2. 환경 변수 설정
`.env` 파일이 이미 설정되어 있습니다.

### 3. PostgreSQL 실행
```bash
docker-compose up -d
```

### 4. 데이터베이스 마이그레이션
```bash
uv run alembic upgrade head
```

### 5. 샘플 데이터 삽입 (선택사항)
```bash
uv run python insert_sample_data.py
```

### 6. 서버 실행
```bash
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

서버가 실행되면 다음 주소에서 접속할 수 있습니다:
- API 서버: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 🧪 테스트

### WebSocket 테스트
브라우저에서 `test_client.html` 파일을 열어 WebSocket 연결을 테스트할 수 있습니다.

### API 테스트
Swagger UI (http://localhost:8000/docs)에서 모든 API 엔드포인트를 테스트할 수 있습니다.

## 📁 프로젝트 구조

```
backend/
├── app/
│   ├── api/                # REST API 라우터
│   │   ├── robots.py       # 로봇 관리 API
│   │   ├── sensors.py      # 센서 데이터 API
│   │   ├── alarms.py       # 알람 관리 API
│   │   └── controls.py     # 제어 로그 API
│   ├── models/             # SQLAlchemy 모델
│   │   ├── robot.py
│   │   ├── sensor.py
│   │   ├── robot_status.py
│   │   ├── alarm.py
│   │   └── control_log.py
│   ├── schemas/            # Pydantic 스키마
│   │   ├── websocket.py    # WebSocket 메시지
│   │   ├── robot.py
│   │   ├── sensor.py
│   │   ├── alarm.py
│   │   └── control.py
│   ├── websocket/          # WebSocket 핸들러
│   │   ├── manager.py      # 연결 관리자
│   │   ├── robot.py        # 로봇 엔드포인트
│   │   └── client.py       # 클라이언트 엔드포인트
│   ├── config.py           # 설정 관리
│   └── database.py         # 데이터베이스 연결
├── alembic/                # 마이그레이션
├── main.py                 # FastAPI 앱
├── test_client.html        # WebSocket 테스트 클라이언트
└── insert_sample_data.py   # 샘플 데이터 삽입
```

## 🔌 API 엔드포인트

### 로봇 관리
- `GET /api/robots` - 로봇 목록 조회
- `GET /api/robots/{robot_id}` - 로봇 상세 조회 (최신 상태 포함)
- `GET /api/robots/{robot_id}/status` - 로봇 최신 상태 조회

### 센서 데이터
- `GET /api/sensors` - 센서 데이터 목록 조회 (페이징, 필터링)
- `GET /api/sensors/latest` - 최신 센서 데이터 조회
- `GET /api/sensors/stats` - 센서 데이터 통계 (평균, 최소, 최대)

### 알람 관리
- `GET /api/alarms` - 알람 목록 조회 (페이징, 필터링)
- `GET /api/alarms/unconfirmed` - 미확인 알람 조회
- `POST /api/alarms/{alarm_id}/confirm` - 알람 확인 처리
- `GET /api/alarms/stats` - 알람 통계

### 제어 로그
- `GET /api/controls` - 제어 로그 목록 조회 (페이징, 필터링)
- `GET /api/controls/latest` - 최근 제어 로그 조회

## 📊 WebSocket 메시지 프로토콜

### 로봇 → 서버
```json
{
  "type": "sensor_data",
  "robot_id": "ROBOT-001",
  "h2s": 5.2,
  "co": 15.3,
  "o2": 20.5,
  "co2": 0.8,
  "temperature": 25.3,
  "humidity": 65.2
}
```

### 클라이언트 → 서버 (제어 명령)
```json
{
  "type": "control",
  "robot_id": "ROBOT-001",
  "command": "goto",
  "command_value": 50.0
}
```

### 서버 → 클라이언트 (브로드캐스트)
모든 센서 데이터, 로봇 상태, 알람이 실시간으로 브로드캐스트됩니다.

## 📝 개발 진행 상황

- ✅ Phase 1: 환경 설정 (완료)
- ✅ Phase 2: 데이터베이스 구축 (완료)
- ✅ Phase 3: WebSocket 구현 (완료)
- ✅ Phase 4: REST API 개발 (완료)
- ⬜ Phase 5: 프론트엔드 연동 (예정)
- ⬜ Phase 6: 테스트 및 최적화 (예정)

## 📄 라이센스

Proprietary - 아웃로봇
