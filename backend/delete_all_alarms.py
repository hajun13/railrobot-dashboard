import asyncio
import sys
import os
from sqlalchemy import text
from app.database import AsyncSessionLocal, engine

sys.path.append(os.getcwd())

async def delete_all_alarms():
    async with AsyncSessionLocal() as session:
        print("Deleting ALL alarms from database...")
        try:
            # Execute delete
            await session.execute(text("DELETE FROM alarms"))
            await session.commit()
            print("✅ Successfully deleted all alarms.")
            
            # Reset sequence if needed (optional, for clean IDs)
            # await session.execute(text("ALTER SEQUENCE alarms_id_seq RESTART WITH 1"))
            # await session.commit()
            
        except Exception as e:
            print(f"❌ Error deleting alarms: {e}")
            await session.rollback()

async def main():
    await delete_all_alarms()
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(main())
