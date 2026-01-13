"""
레일로봇 관제 시스템 백엔드 메인 애플리케이션
FastAPI 기반 WebSocket 및 REST API 서버
"""
from fastapi import FastAPI, WebSocket, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.ext.asyncio import AsyncSession
import logging

from app.config import settings
from app.database import get_db
from app.websocket.robot import handle_robot_websocket
from app.websocket.client import handle_client_websocket

# 로깅 설정
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# FastAPI 앱 생성
app = FastAPI(
    title=settings.APP_NAME,
    version="1.0.0",
    description="레일로봇 관제 시스템 백엔드 API"
)

# CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============= Startup/Shutdown 이벤트 =============
@app.on_event("startup")
async def startup_event():
    """서버 시작 시 실행"""
    logger.info(f"🚀 {settings.APP_NAME} 시작")
    logger.info(f"📊 데이터베이스: {settings.DATABASE_URL.split('@')[-1]}")
    logger.info(f"🔧 디버그 모드: {settings.DEBUG}")


@app.on_event("shutdown")
async def shutdown_event():
    """서버 종료 시 실행"""
    logger.info(f"🛑 {settings.APP_NAME} 종료")


# ============= Health Check =============
@app.get("/")
async def root():
    """루트 엔드포인트"""
    return {
        "message": "레일로봇 관제 시스템 백엔드 API",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/health")
async def health_check():
    """헬스 체크 엔드포인트"""
    return {
        "status": "healthy",
        "app_name": settings.APP_NAME,
        "debug": settings.DEBUG
    }


# ============= WebSocket 엔드포인트 =============
@app.websocket("/ws/robot/{robot_id}")
async def websocket_robot_endpoint(
    websocket: WebSocket,
    robot_id: str,
    db: AsyncSession = Depends(get_db)
):
    """
    로봇 WebSocket 엔드포인트
    
    Args:
        robot_id: 로봇 ID (ROBOT-001, ROBOT-002)
    
    프로토콜:
        - 센서 데이터 수신
        - 로봇 상태 수신
        - AI 알람 수신
        - 제어 명령 전송
    """
    logger.info(f"로봇 {robot_id} WebSocket 연결 요청")
    await handle_robot_websocket(websocket, robot_id, db)


@app.websocket("/ws/client")
async def websocket_client_endpoint(
    websocket: WebSocket,
    db: AsyncSession = Depends(get_db)
):
    """
    클라이언트 WebSocket 엔드포인트
    
    프로토콜:
        - 실시간 데이터 브로드캐스트 수신
        - 제어 명령 전송
        - 카메라 제어 전송
    """
    logger.info("클라이언트 WebSocket 연결 요청")
    await handle_client_websocket(websocket, db)


# ============= REST API 라우터 =============
from app.api import robots, sensors, alarms, controls

app.include_router(robots.router, prefix="/api/robots", tags=["robots"])
app.include_router(sensors.router, prefix="/api/sensors", tags=["sensors"])
app.include_router(alarms.router, prefix="/api/alarms", tags=["alarms"])
app.include_router(controls.router, prefix="/api/controls", tags=["controls"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )
