# 레일로봇 관제 시스템 - 1대 테스트 가이드

## 🎯 테스트 개요
ROBOT-001 (1호기) 1대로 모든 기능을 테스트합니다.

## 📝 테스트 순서

### 1. 데이터베이스 초기화 (선택사항)
```bash
cd ~/workspace/company/tancheon-railrobot/backend

# 기존 데이터가 있다면 삭제하고 새로 시작
docker-compose down -v
docker-compose up -d

# 마이그레이션 실행
uv run alembic upgrade head
```

### 2. 샘플 로봇 데이터 삽입
```bash
# ROBOT-001 (1호기) 데이터 삽입
uv run python insert_sample_data.py
```

### 3. 백엔드 서버 실행
```bash
# 터미널 1
cd ~/workspace/company/tancheon-railrobot/backend
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 4. 프론트엔드 개발 서버 실행
```bash
# 터미널 2
cd ~/workspace/company/tancheon-railrobot/frontend
npm run dev
```

### 5. 로봇 시뮬레이터 실행
```bash
# 터미널 3
cd ~/workspace/company/tancheon-railrobot/backend

# websockets 패키지 설치 (처음 한 번만)
uv add websockets

# 시뮬레이터 실행
uv run python robot_simulator.py
```

## 🧪 테스트 시나리오

### 테스트 1: API 연동 확인
1. 브라우저에서 http://localhost:3000/test 접속
2. **로봇 탭** 클릭 → "새로고침" 버튼 클릭
3. ✅ ROBOT-001 (1호기) 정보가 표시되는지 확인

### 테스트 2: WebSocket 연결 확인
1. 우측 상단에 "✅ WebSocket 연결됨" 표시 확인
2. 연결이 안 되면 "WebSocket 연결" 버튼 클릭

### 테스트 3: 센서 데이터 수신
1. 로봇 시뮬레이터가 실행 중인지 확인
2. **센서 탭** 클릭 → "새로고침" 버튼 클릭
3. ✅ ROBOT-001의 센서 데이터 확인 (5초마다 업데이트)
4. **WebSocket 탭**에서 실시간 `sensor_data` 메시지 확인

### 테스트 4: 로봇 제어
1. **제어 탭** 클릭
2. "로봇 선택"에서 "1호기 (ROBOT-001)" 선택
3. "⬆️ 전진 (10m)" 버튼 클릭
4. ✅ 제어 로그에 명령 기록 확인
5. ✅ WebSocket 탭에서 `control` 메시지 전송 확인
6. ✅ 시뮬레이터 터미널에서 명령 수신 로그 확인
7. ✅ `control_response` 메시지 수신 확인

### 테스트 5: 알람 수신
1. 시뮬레이터가 자동으로 랜덤 알람 전송 (10% 확률, 5초마다)
2. **알람 탭** 클릭 → 미확인 알람 목록 확인
3. ✅ 알람이 실시간으로 추가되는지 확인
4. **WebSocket 탭**에서 `alarm` 메시지 확인

### 테스트 6: Swagger UI
1. http://localhost:8000/docs 접속
2. 각 API 엔드포인트 테스트
   - GET /api/robots
   - GET /api/sensors/latest
   - GET /api/alarms/unconfirmed
   - GET /api/controls/latest

## 📊 시뮬레이터 동작

로봇 시뮬레이터(`robot_simulator.py`)는 다음을 수행합니다:

### 자동 전송 (5초마다)
- 📊 센서 데이터 (H₂S, CO, O₂, CO₂, 온도, 습도)
- 🔋 로봇 상태 (위치, 배터리, 상태)
- 🚨 랜덤 알람 (10% 확률)

### 제어 명령 응답
- ⬆️ forward - 전진
- ⬇️ backward - 후진
- ⏹️ stop - 정지
- 🔌 return - 충전소 복귀
- 📍 goto - 특정 위치 이동

### 시뮬레이션 특징
- 배터리: 이동 시 감소, 충전소에서 충전
- 위치: 0m ~ 100m 범위
- 상태: 대기 → 이동중 → 정지 → 복귀중

## 🔧 트러블슈팅

### WebSocket 연결 실패
```bash
# 백엔드 서버가 실행 중인지 확인
curl http://localhost:8000/health

# 로그 확인
# 터미널 1 (백엔드)에서 연결 로그 확인
```

### 시뮬레이터 연결 실패
```bash
# websockets 패키지 설치 확인
uv run python -c "import websockets; print('OK')"

# 포트 8000이 사용 중인지 확인
lsof -i :8000
```

### 데이터가 표시되지 않음
```bash
# 데이터베이스에 로봇 데이터가 있는지 확인
docker exec -it railrobot-db psql -U railrobot -d railrobot_db -c "SELECT * FROM robots;"

# 없다면 다시 삽입
uv run python insert_sample_data.py
```

## 📸 예상 결과

### 로봇 탭
- 1호기 카드 1개 표시
- ID: ROBOT-001
- 담당 구간: 1구간
- 레일 형태: 직선형

### 센서 탭
- ROBOT-001의 최신 센서 데이터
- 6개 센서 값 (H₂S, CO, O₂, CO₂, 온도, 습도)

### 알람 탭
- 시뮬레이터가 보낸 테스트 알람들
- 안전모 / 화재 / LED 타입
- 경고 / 심각 레벨

### 제어 탭
- 제어 버튼 활성화
- 명령 전송 후 로그에 기록
- pending → success 상태 변화

### WebSocket 탭
- 실시간 메시지 스트림
- sensor_data, robot_status, alarm, control, control_response

## 🎉 성공 기준

✅ 모든 API 엔드포인트 정상 응답
✅ WebSocket 연결 및 실시간 통신
✅ 센서 데이터 5초마다 수신
✅ 제어 명령 전송 및 응답 수신
✅ 알람 실시간 수신 및 표시
✅ 로봇 시뮬레이터 정상 동작
