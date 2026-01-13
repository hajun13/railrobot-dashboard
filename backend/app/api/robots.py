"""
로봇 관리 API
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List

from app.database import get_db
from app.models.robot import Robot
from app.models.robot_status import RobotStatus
from app.schemas.robot import RobotResponse, RobotWithLatestStatus, RobotStatusResponse

router = APIRouter()


@router.get("/", response_model=List[RobotResponse])
async def get_robots(db: AsyncSession = Depends(get_db)):
    """
    로봇 목록 조회
    
    Returns:
        로봇 목록
    """
    stmt = select(Robot)
    result = await db.execute(stmt)
    robots = result.scalars().all()
    
    return robots


@router.get("/{robot_id}", response_model=RobotWithLatestStatus)
async def get_robot(robot_id: str, db: AsyncSession = Depends(get_db)):
    """
    로봇 상세 조회 (최신 상태 포함)
    
    Args:
        robot_id: 로봇 ID (ROBOT-001, ROBOT-002)
    
    Returns:
        로봇 정보 + 최신 상태
    """
    # 로봇 조회
    stmt = select(Robot).where(Robot.id == robot_id)
    result = await db.execute(stmt)
    robot = result.scalar_one_or_none()
    
    if not robot:
        raise HTTPException(status_code=404, detail=f"로봇 {robot_id}을(를) 찾을 수 없습니다")
    
    # 최신 상태 조회
    status_stmt = select(RobotStatus).where(
        RobotStatus.robot_id == robot_id
    ).order_by(RobotStatus.timestamp.desc()).limit(1)
    
    status_result = await db.execute(status_stmt)
    latest_status = status_result.scalar_one_or_none()
    
    return RobotWithLatestStatus(
        **robot.__dict__,
        latest_status=latest_status
    )


@router.get("/{robot_id}/status", response_model=RobotStatusResponse)
async def get_robot_latest_status(robot_id: str, db: AsyncSession = Depends(get_db)):
    """
    로봇 최신 상태 조회
    
    Args:
        robot_id: 로봇 ID
    
    Returns:
        최신 로봇 상태
    """
    stmt = select(RobotStatus).where(
        RobotStatus.robot_id == robot_id
    ).order_by(RobotStatus.timestamp.desc()).limit(1)
    
    result = await db.execute(stmt)
    status = result.scalar_one_or_none()
    
    if not status:
        raise HTTPException(
            status_code=404,
            detail=f"로봇 {robot_id}의 상태를 찾을 수 없습니다"
        )
    
    return status
