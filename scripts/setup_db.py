import asyncio
import asyncpg


async def main():
    conn = await asyncpg.connect("postgresql://postgres:postgres@localhost/postgres")
    try:
        await conn.execute("CREATE USER documind WITH PASSWORD 'documind'")
        print("user created")
    except Exception as e:
        print("user:", e)
    try:
        await conn.execute("CREATE DATABASE documind OWNER documind")
        print("db created")
    except Exception as e:
        print("db:", e)
    await conn.close()


asyncio.run(main())
