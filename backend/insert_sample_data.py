"""
샘플 데이터 삽입 스크립트
로봇 2대의 기본 정보를 데이터베이스에 추가합니다.
"""
import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import AsyncSessionLocal
from app.models.robot import Robot


async def insert_sample_robots():
    """샘플 로봇 데이터 삽입"""
    async with AsyncSessionLocal() as session:
        # 기존 로봇 확인
        from sqlalchemy import select
        stmt = select(Robot)
        result = await session.execute(stmt)
        existing_robots = result.scalars().all()
        
        if existing_robots:
            print(f"이미 {len(existing_robots)}개의 로봇이 등록되어 있습니다.")
            for robot in existing_robots:
                print(f"  - {robot.id}: {robot.name} ({robot.rail_type})")
            return
        
        # 로봇 1호기만 생성
        robot1 = Robot(
            id="ROBOT-001",
            name="1호기",
            section_id=1,
            rail_type="직선형"
        )
        
        session.add(robot1)
        
        await session.commit()
        
        print("✅ 샘플 로봇 데이터 삽입 완료! (1대)")
        print(f"  - {robot1.id}: {robot1.name} ({robot1.rail_type})")


if __name__ == "__main__":
    print("샘플 로봇 데이터를 삽입합니다...")
    asyncio.run(insert_sample_robots())
