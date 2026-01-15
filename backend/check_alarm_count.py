import asyncio
import sys
import os
from sqlalchemy import text, select, func
from app.database import AsyncSessionLocal
from app.models.alarm import Alarm

sys.path.append(os.getcwd())

async def check_count():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(func.count(Alarm.id)))
        count = result.scalar()
        print(f"Total Alarms: {count}")

if __name__ == "__main__":
    asyncio.run(check_count())
