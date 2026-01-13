"""
제어 로그 API
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from typing import Optional
from datetime import datetime

from app.database import get_db
from app.models.control_log import ControlLog
from app.schemas.control import ControlLogResponse, ControlLogList

router = APIRouter()


@router.get("/", response_model=ControlLogList)
async def get_control_logs(
    robot_id: Optional[str] = Query(None, description="로봇 ID로 필터링"),
    command: Optional[str] = Query(None, description="명령어로 필터링"),
    status: Optional[str] = Query(None, description="상태로 필터링"),
    start_time: Optional[datetime] = Query(None, description="시작 시간"),
    end_time: Optional[datetime] = Query(None, description="종료 시간"),
    page: int = Query(1, ge=1, description="페이지 번호"),
    page_size: int = Query(50, ge=1, le=1000, description="페이지 크기"),
    db: AsyncSession = Depends(get_db)
):
    """
    제어 로그 목록 조회
    
    Query Parameters:
        - robot_id: 로봇 ID 필터
        - command: 명령어 필터 (forward/backward/stop/goto/speed/return)
        - status: 상태 필터 (pending/success/failed/timeout)
        - start_time: 시작 시간
        - end_time: 종료 시간
        - page: 페이지 번호
        - page_size: 페이지 크기
    
    Returns:
        제어 로그 목록
    """
    # 조건 생성
    conditions = []
    if robot_id:
        conditions.append(ControlLog.robot_id == robot_id)
    if command:
        conditions.append(ControlLog.command == command)
    if status:
        conditions.append(ControlLog.status == status)
    if start_time:
        conditions.append(ControlLog.executed_at >= start_time)
    if end_time:
        conditions.append(ControlLog.executed_at <= end_time)
    
    # 전체 개수 조회
    count_stmt = select(func.count(ControlLog.id))
    if conditions:
        count_stmt = count_stmt.where(and_(*conditions))
    
    count_result = await db.execute(count_stmt)
    total = count_result.scalar()
    
    # 데이터 조회
    stmt = select(ControlLog)
    if conditions:
        stmt = stmt.where(and_(*conditions))
    
    stmt = stmt.order_by(ControlLog.executed_at.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    
    result = await db.execute(stmt)
    items = result.scalars().all()
    
    return ControlLogList(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        has_next=total > page * page_size
    )


@router.get("/latest", response_model=list[ControlLogResponse])
async def get_latest_control_logs(
    robot_id: Optional[str] = Query(None, description="로봇 ID로 필터링"),
    limit: int = Query(10, ge=1, le=100, description="조회 개수"),
    db: AsyncSession = Depends(get_db)
):
    """
    최근 제어 로그 조회
    
    Query Parameters:
        - robot_id: 로봇 ID 필터
        - limit: 조회 개수 (최대 100)
    
    Returns:
        최근 제어 로그 목록
    """
    stmt = select(ControlLog)
    if robot_id:
        stmt = stmt.where(ControlLog.robot_id == robot_id)
    
    stmt = stmt.order_by(ControlLog.executed_at.desc()).limit(limit)
    
    result = await db.execute(stmt)
    items = result.scalars().all()
    
    return items
