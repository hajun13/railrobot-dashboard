"""
센서 데이터 API
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from typing import Optional
from datetime import datetime, timedelta

from app.database import get_db
from app.models.sensor import SensorData
from app.schemas.sensor import (
    SensorDataResponse,
    SensorDataList,
    SensorStats,
    SensorStatsResponse
)

router = APIRouter()


@router.get("/", response_model=SensorDataList)
async def get_sensor_data(
    robot_id: Optional[str] = Query(None, description="로봇 ID로 필터링"),
    start_time: Optional[datetime] = Query(None, description="시작 시간"),
    end_time: Optional[datetime] = Query(None, description="종료 시간"),
    page: int = Query(1, ge=1, description="페이지 번호"),
    page_size: int = Query(50, ge=1, le=1000, description="페이지 크기"),
    db: AsyncSession = Depends(get_db)
):
    """
    센서 데이터 조회
    
    Query Parameters:
        - robot_id: 로봇 ID 필터
        - start_time: 시작 시간
        - end_time: 종료 시간
        - page: 페이지 번호 (1부터 시작)
        - page_size: 페이지 크기 (최대 1000)
    
    Returns:
        센서 데이터 목록
    """
    # 조건 생성
    conditions = []
    if robot_id:
        conditions.append(SensorData.robot_id == robot_id)
    if start_time:
        conditions.append(SensorData.timestamp >= start_time)
    if end_time:
        conditions.append(SensorData.timestamp <= end_time)
    
    # 전체 개수 조회
    count_stmt = select(func.count(SensorData.id))
    if conditions:
        count_stmt = count_stmt.where(and_(*conditions))
    
    count_result = await db.execute(count_stmt)
    total = count_result.scalar()
    
    # 데이터 조회
    stmt = select(SensorData)
    if conditions:
        stmt = stmt.where(and_(*conditions))
    
    stmt = stmt.order_by(SensorData.timestamp.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    
    result = await db.execute(stmt)
    items = result.scalars().all()
    
    return SensorDataList(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        has_next=total > page * page_size
    )


@router.get("/latest", response_model=list[SensorDataResponse])
async def get_latest_sensor_data(
    robot_id: Optional[str] = Query(None, description="로봇 ID로 필터링"),
    db: AsyncSession = Depends(get_db)
):
    """
    최신 센서 데이터 조회 (로봇별 최신 1개)
    
    Query Parameters:
        - robot_id: 특정 로봇만 조회
    
    Returns:
        최신 센서 데이터
    """
    if robot_id:
        # 특정 로봇의 최신 데이터
        stmt = select(SensorData).where(
            SensorData.robot_id == robot_id
        ).order_by(SensorData.timestamp.desc()).limit(1)
    else:
        # 모든 로봇의 최신 데이터
        from sqlalchemy import distinct
        
        # 각 로봇별로 최신 데이터 조회
        subquery = select(
            SensorData.robot_id,
            func.max(SensorData.timestamp).label('max_timestamp')
        ).group_by(SensorData.robot_id).subquery()
        
        stmt = select(SensorData).join(
            subquery,
            and_(
                SensorData.robot_id == subquery.c.robot_id,
                SensorData.timestamp == subquery.c.max_timestamp
            )
        )
    
    result = await db.execute(stmt)
    items = result.scalars().all()
    
    return items


@router.get("/stats", response_model=SensorStatsResponse)
async def get_sensor_stats(
    robot_id: Optional[str] = Query(None, description="로봇 ID로 필터링"),
    start_time: Optional[datetime] = Query(None, description="시작 시간"),
    end_time: Optional[datetime] = Query(None, description="종료 시간"),
    db: AsyncSession = Depends(get_db)
):
    """
    센서 데이터 통계 조회
    
    Query Parameters:
        - robot_id: 로봇 ID 필터
        - start_time: 시작 시간
        - end_time: 종료 시간
    
    Returns:
        센서별 평균, 최소, 최대 통계
    """
    # 기본 시간 범위 설정 (최근 24시간)
    if not end_time:
        end_time = datetime.now()
    if not start_time:
        start_time = end_time - timedelta(hours=24)
    
    # 조건 생성
    conditions = [
        SensorData.timestamp >= start_time,
        SensorData.timestamp <= end_time
    ]
    if robot_id:
        conditions.append(SensorData.robot_id == robot_id)
    
    # 각 센서별 통계 계산
    sensor_columns = ['h2s', 'co', 'o2', 'co2', 'temperature', 'humidity']
    stats_list = []
    
    for sensor_col in sensor_columns:
        column = getattr(SensorData, sensor_col)
        
        stmt = select(
            SensorData.robot_id,
            func.avg(column).label('avg'),
            func.min(column).label('min'),
            func.max(column).label('max'),
            func.count(column).label('count')
        ).where(and_(*conditions))
        
        if not robot_id:
            stmt = stmt.group_by(SensorData.robot_id)
        
        result = await db.execute(stmt)
        rows = result.all()
        
        for row in rows:
            stats_list.append(SensorStats(
                robot_id=row.robot_id if robot_id is None else robot_id,
                sensor_type=sensor_col,
                avg=float(row.avg) if row.avg else None,
                min=float(row.min) if row.min else None,
                max=float(row.max) if row.max else None,
                count=row.count,
                start_time=start_time,
                end_time=end_time
            ))
    
    return SensorStatsResponse(stats=stats_list)
