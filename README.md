# 탄천 레일로봇 대시보드

레일로봇 2대를 실시간으로 모니터링하고 제어하는 웹 기반 관제 시스템입니다.

## 🚀 빠른 시작

### 사전 요구사항

- **Node.js** 18 이상
- **Python** 3.11 이상
- **Docker** & **Docker Compose**
- **uv** (Python 패키지 관리자)

### 1. 백엔드 실행

```bash
# 백엔드 디렉토리로 이동
cd backend

# PostgreSQL 실행
docker-compose up -d

# 데이터베이스 마이그레이션
uv run alembic upgrade head

# (선택) 샘플 데이터 삽입
uv run python insert_sample_data.py

# 백엔드 서버 실행
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**백엔드 서버**: http://localhost:8000  
**API 문서**: http://localhost:8000/docs

### 2. 프론트엔드 실행

```bash
# 프론트엔드 디렉토리로 이동
cd frontend

# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

**프론트엔드**: http://localhost:3000

### 3. 로봇 시뮬레이터 실행 (선택)

테스트용 로봇 시뮬레이터를 실행하여 실시간 데이터를 생성할 수 있습니다:

```bash
cd backend
uv run python robot_simulator.py
```

---

## 📁 프로젝트 구조

```
tancheon-railrobot/
├── backend/              # FastAPI 백엔드 서버
│   ├── app/
│   │   ├── api/         # REST API 라우터
│   │   ├── models/      # SQLAlchemy 모델
│   │   ├── schemas/     # Pydantic 스키마
│   │   └── websocket/   # WebSocket 핸들러
│   ├── main.py          # FastAPI 앱 진입점
│   └── robot_simulator.py  # 로봇 시뮬레이터
│
└── frontend/            # Next.js 프론트엔드
    ├── src/
    │   ├── app/         # Next.js App Router
    │   ├── widgets/     # UI 컴포넌트
    │   └── shared/      # 공유 유틸리티
    └── package.json
```

---

## 🎯 주요 기능

### 실시간 모니터링

- ✅ 센서 데이터 실시간 표시 (H2S, CO, O2, CO2, 온도, 습도)
- ✅ 로봇 상태 모니터링 (위치, 배터리, 상태)
- ✅ AI 알람 실시간 수신 및 관리

### 로봇 제어

- ✅ 이동 제어 (전진, 후진, 정지, 위치 이동)
- ✅ 속도 제어
- ✅ 충전소 복귀
- ✅ **PTZ 카메라 제어** (Pan, Tilt, Zoom)

### 데이터 관리

- ✅ 알람 이력 조회 및 Excel 다운로드
- ✅ 센서 데이터 통계
- ✅ 제어 로그 이력

---

## 🔌 WebSocket 통신

### 클라이언트 연결

```
ws://localhost:8000/ws/client
```

### 로봇 연결

```
ws://localhost:8000/ws/robot/{robot_id}
```

### 메시지 타입

- `sensor_data`: 센서 데이터
- `robot_status`: 로봇 상태
- `alarm`: AI 알람
- `control`: 제어 명령
- `ptz_control`: PTZ 카메라 제어

자세한 프로토콜은 [`backend/README.md`](backend/README.md) 참조

---

## 📹 PTZ 카메라 제어

프론트엔드 대시보드에서 카메라를 실시간으로 제어할 수 있습니다:

- **Pan**: 좌우 회전
- **Tilt**: 상하 회전
- **Zoom**: 확대/축소
- **Home**: 홈 위치로 복귀

### 로봇 측 연동 가이드

로봇 개발자를 위한 상세 가이드:

- [로봇 클라이언트 연동 가이드](docs/robot-client-integration.md)
- [실행 가능한 Python 코드](docs/robot_client.py)

---

## 🧪 테스트

### 백엔드 API 테스트

Swagger UI에서 모든 API를 테스트할 수 있습니다:

```
http://localhost:8000/docs
```

### WebSocket 테스트

브라우저에서 테스트 클라이언트 열기:

```
backend/test_client.html
```

---

## 🛠️ 기술 스택

### 백엔드

- **FastAPI** - 고성능 비동기 웹 프레임워크
- **PostgreSQL** - 관계형 데이터베이스
- **SQLAlchemy** - ORM (비동기)
- **WebSocket** - 실시간 양방향 통신
- **Alembic** - 데이터베이스 마이그레이션

### 프론트엔드

- **Next.js 14** - React 프레임워크 (App Router)
- **TypeScript** - 타입 안전성
- **Tailwind CSS** - 유틸리티 CSS
- **shadcn/ui** - UI 컴포넌트 라이브러리
- **WebSocket** - 실시간 데이터 수신

---

## 📝 환경 변수

### 백엔드 (`.env`)

```env
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/railrobot
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=railrobot
```

### 프론트엔드 (`.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000/ws/client
```

---

## 🚨 문제 해결

### 백엔드 서버가 시작되지 않는 경우

```bash
# PostgreSQL 상태 확인
docker-compose ps

# 데이터베이스 재시작
docker-compose down
docker-compose up -d

# 마이그레이션 재실행
uv run alembic upgrade head
```

### 프론트엔드가 백엔드에 연결되지 않는 경우

- `.env.local` 파일의 URL 확인
- 백엔드 서버가 실행 중인지 확인
- 브라우저 콘솔에서 에러 확인

### WebSocket 연결 실패

- 백엔드 서버가 실행 중인지 확인
- 방화벽 설정 확인
- WebSocket URL이 올바른지 확인

---

## 📚 추가 문서

- [백엔드 상세 가이드](backend/README.md)
- [백엔드 테스트 가이드](backend/TEST_GUIDE.md)
- [PTZ 카메라 통합 가이드](docs/camera-ptz-guide.md)
- [로봇 클라이언트 연동](docs/robot-client-integration.md)

---

## 📄 라이센스

Proprietary - 아웃로봇
