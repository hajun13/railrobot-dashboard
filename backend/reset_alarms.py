import asyncio
import sys
import os
from sqlalchemy import text
from app.database import AsyncSessionLocal

sys.path.append(os.getcwd())

async def reset_alarms():
    async with AsyncSessionLocal() as session:
        print("Resetting all alarms to UNCONFIRMED...")
        await session.execute(
            text("UPDATE alarms SET is_confirmed = false, confirmed_at = NULL, confirmed_by = NULL")
        )
        await session.commit()
        print("Done. All alarms are now unconfirmed.")

if __name__ == "__main__":
    asyncio.run(reset_alarms())
