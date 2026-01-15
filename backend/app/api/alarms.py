"""
알람 관리 API
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, delete
from typing import Optional
from datetime import datetime

from app.database import get_db
from app.models.alarm import Alarm
from app.schemas.alarm import (
    AlarmResponse,
    AlarmList,
    AlarmConfirmRequest,
    AlarmStats,
    DeleteAlarmsRequest
)

router = APIRouter()


@router.get("/", response_model=AlarmList)
async def get_alarms(
    robot_id: Optional[str] = Query(None, description="로봇 ID로 필터링"),
    is_confirmed: Optional[bool] = Query(None, description="확인 여부로 필터링"),
    alarm_type: Optional[str] = Query(None, description="알람 타입으로 필터링"),
    severity: Optional[str] = Query(None, description="심각도로 필터링"),
    page: int = Query(1, ge=1, description="페이지 번호"),
    page_size: int = Query(50, ge=1, le=1000, description="페이지 크기"),
    db: AsyncSession = Depends(get_db)
):
    """
    알람 목록 조회
    
    Query Parameters:
        - robot_id: 로봇 ID 필터
        - is_confirmed: 확인 여부 (true/false)
        - alarm_type: 알람 타입 (안전모/화재/LED)
        - severity: 심각도 (경고/심각)
        - page: 페이지 번호
        - page_size: 페이지 크기
    
    Returns:
        알람 목록
    """
    # 조건 생성
    conditions = []
    if robot_id:
        conditions.append(Alarm.robot_id == robot_id)
    if is_confirmed is not None:
        conditions.append(Alarm.is_confirmed == is_confirmed)
    if alarm_type:
        conditions.append(Alarm.alarm_type == alarm_type)
    if severity:
        conditions.append(Alarm.severity == severity)
    
    # 전체 개수 조회
    count_stmt = select(func.count(Alarm.id))
    if conditions:
        count_stmt = count_stmt.where(and_(*conditions))
    
    count_result = await db.execute(count_stmt)
    total = count_result.scalar()
    
    # 데이터 조회
    stmt = select(Alarm)
    if conditions:
        stmt = stmt.where(and_(*conditions))
    
    stmt = stmt.order_by(Alarm.created_at.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    
    result = await db.execute(stmt)
    items = result.scalars().all()
    
    return AlarmList(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        has_next=total > page * page_size
    )


@router.get("/unconfirmed", response_model=AlarmList)
async def get_unconfirmed_alarms(
    robot_id: Optional[str] = Query(None, description="로봇 ID로 필터링"),
    page: int = Query(1, ge=1, description="페이지 번호"),
    page_size: int = Query(50, ge=1, le=1000, description="페이지 크기"),
    db: AsyncSession = Depends(get_db)
):
    """
    미확인 알람 목록 조회
    
    Query Parameters:
        - robot_id: 로봇 ID 필터
        - page: 페이지 번호
        - page_size: 페이지 크기
    
    Returns:
        미확인 알람 목록
    """
    conditions = [Alarm.is_confirmed == False]
    if robot_id:
        conditions.append(Alarm.robot_id == robot_id)
    
    # 전체 개수 조회
    count_stmt = select(func.count(Alarm.id)).where(and_(*conditions))
    count_result = await db.execute(count_stmt)
    total = count_result.scalar()
    
    # 데이터 조회
    stmt = select(Alarm).where(and_(*conditions))
    stmt = stmt.order_by(Alarm.created_at.desc())
    stmt = stmt.offset((page - 1) * page_size).limit(page_size)
    
    result = await db.execute(stmt)
    items = result.scalars().all()
    
    return AlarmList(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        has_next=total > page * page_size
    )


@router.post("/{alarm_id}/confirm", response_model=AlarmResponse)
async def confirm_alarm(
    alarm_id: int,
    request: AlarmConfirmRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    알람 확인 처리
    
    Args:
        alarm_id: 알람 ID
        request: 확인 요청 (확인자 정보)
    
    Returns:
        업데이트된 알람 정보
    """
    # 알람 조회
    stmt = select(Alarm).where(Alarm.id == alarm_id)
    result = await db.execute(stmt)
    alarm = result.scalar_one_or_none()
    
    if not alarm:
        raise HTTPException(status_code=404, detail=f"알람 {alarm_id}를 찾을 수 없습니다")
    
    if alarm.is_confirmed:
        raise HTTPException(status_code=400, detail="이미 확인된 알람입니다")
    
    # 알람 확인 처리
    alarm.is_confirmed = True
    alarm.confirmed_at = datetime.now()
    alarm.confirmed_by = request.confirmed_by
    
    await db.commit()
    await db.refresh(alarm)
    
    return alarm


@router.delete("/{alarm_id}", status_code=200)
async def delete_alarm(
    alarm_id: int,
    db: AsyncSession = Depends(get_db)
):
    """
    알람 삭제
    """
    stmt = select(Alarm).where(Alarm.id == alarm_id)
    result = await db.execute(stmt)
    alarm = result.scalar_one_or_none()
    
    if not alarm:
        raise HTTPException(status_code=404, detail=f"알람 {alarm_id}를 찾을 수 없습니다")
    
    await db.delete(alarm)
    await db.commit()
    return {"status": "ok", "message": "deleted"}


@router.delete("/", status_code=200)
async def delete_alarms(
    ids: Optional[str] = Query(None, description="삭제할 알람 ID 목록 (콤마로 구분)"),
    delete_all: bool = Query(False, description="전체 삭제 여부"),
    db: AsyncSession = Depends(get_db)
):
    """
    알람 일괄 삭제
    """
    if delete_all:
        await db.execute(delete(Alarm))
    elif ids:
        try:
            id_list = [int(i.strip()) for i in ids.split(',') if i.strip().isdigit()]
            if id_list:
                await db.execute(delete(Alarm).where(Alarm.id.in_(id_list)))
        except ValueError:
            raise HTTPException(status_code=400, detail="잘못된 ID 형식입니다")
    
    await db.commit()
    return {"status": "ok", "message": "deleted"}


@router.post("/delete", status_code=200)
async def delete_alarms_post(
    body: DeleteAlarmsRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    알람 일괄 삭제 (POST)
    - URL 길이 제한을 피하기 위해 Body로 ID 목록을 받습니다.
    """
    if body.delete_all:
        await db.execute(delete(Alarm))
    elif body.ids:
        await db.execute(delete(Alarm).where(Alarm.id.in_(body.ids)))
    
    await db.commit()
    return {"status": "ok", "message": "deleted"}



@router.get("/stats", response_model=AlarmStats)
async def get_alarm_stats(
    robot_id: Optional[str] = Query(None, description="로봇 ID로 필터링"),
    start_time: Optional[datetime] = Query(None, description="시작 시간"),
    end_time: Optional[datetime] = Query(None, description="종료 시간"),
    db: AsyncSession = Depends(get_db)
):
    """
    알람 통계 조회
    
    Query Parameters:
        - robot_id: 로봇 ID 필터
        - start_time: 시작 시간
        - end_time: 종료 시간
    
    Returns:
        알람 통계 (총 개수, 미확인 개수, 타입별, 심각도별, 로봇별)
    """
    # 조건 생성
    conditions = []
    if robot_id:
        conditions.append(Alarm.robot_id == robot_id)
    if start_time:
        conditions.append(Alarm.created_at >= start_time)
    if end_time:
        conditions.append(Alarm.created_at <= end_time)
    
    # 전체 개수
    total_stmt = select(func.count(Alarm.id))
    if conditions:
        total_stmt = total_stmt.where(and_(*conditions))
    total_result = await db.execute(total_stmt)
    total = total_result.scalar()
    
    # 미확인 개수
    unconfirmed_conditions = conditions + [Alarm.is_confirmed == False]
    unconfirmed_stmt = select(func.count(Alarm.id)).where(and_(*unconfirmed_conditions))
    unconfirmed_result = await db.execute(unconfirmed_stmt)
    unconfirmed = unconfirmed_result.scalar()
    
    # 타입별 통계
    type_stmt = select(
        Alarm.alarm_type,
        func.count(Alarm.id).label('count')
    )
    if conditions:
        type_stmt = type_stmt.where(and_(*conditions))
    type_stmt = type_stmt.group_by(Alarm.alarm_type)
    type_result = await db.execute(type_stmt)
    by_type = {row.alarm_type: row.count for row in type_result}
    
    # 심각도별 통계
    severity_stmt = select(
        Alarm.severity,
        func.count(Alarm.id).label('count')
    )
    if conditions:
        severity_stmt = severity_stmt.where(and_(*conditions))
    severity_stmt = severity_stmt.group_by(Alarm.severity)
    severity_result = await db.execute(severity_stmt)
    by_severity = {row.severity: row.count for row in severity_result}
    
    # 로봇별 통계
    robot_stmt = select(
        Alarm.robot_id,
        func.count(Alarm.id).label('count')
    )
    if conditions:
        robot_stmt = robot_stmt.where(and_(*conditions))
    robot_stmt = robot_stmt.group_by(Alarm.robot_id)
    robot_result = await db.execute(robot_stmt)
    by_robot = {row.robot_id: row.count for row in robot_result}
    
    return AlarmStats(
        total=total,
        unconfirmed=unconfirmed,
        by_type=by_type,
        by_severity=by_severity,
        by_robot=by_robot
    )
