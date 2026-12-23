"""Seed the database with neutral demo data."""
import asyncio
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "backend"))

from sqlalchemy import select

from app.core.database import AsyncSessionLocal, engine, Base
from app.models.user import User, UserRole
from app.models.knowledge import KnowledgeDocument
from app.core.security import hash_password
from app.services.knowledge_service import index_document


async def main():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as db:
        # test user
        existing = await db.execute(select(User).where(User.email == "demo@example.com"))
        if not existing.scalar_one_or_none():
            user = User(email="demo@example.com", password_hash=hash_password("demo123"), role=UserRole.user)
            db.add(user)
            await db.commit()
            print("created demo user: demo@example.com / demo123")

        existing_admin = await db.execute(select(User).where(User.email == "admin@example.com"))
        if not existing_admin.scalar_one_or_none():
            admin = User(email="admin@example.com", password_hash=hash_password("admin123"), role=UserRole.admin)
            db.add(admin)
            await db.commit()
            print("created admin user: admin@example.com / admin123")

        existing_guest = await db.execute(select(User).where(User.email == "guest@example.com"))
        if not existing_guest.scalar_one_or_none():
            guest = User(email="guest@example.com", password_hash=hash_password("guest123"), role=UserRole.user)
            db.add(guest)
            await db.commit()
            print("created guest user: guest@example.com / guest123")

    # knowledge base documents
    docs = [
        ("Договор поставки", "ДОГОВОР №100 от 01.01.2024\nЗаказчик: ООО Альфа. Исполнитель: ООО Бета.\nПредмет: поставка оборудования на сумму 2 000 000 руб.\nСрок: 60 дней."),
        ("Регламент закупок", "Регламент закупок v2.0\n1. Все закупки свыше 100 000 руб. требуют согласования.\n2. Поставщик должен быть аккредитован.\n3. Срок оплаты — 30 дней."),
        ("Инструкция по работе с CRM", "CRM инструкция\n1. Создание заявки: меню → Заявки → Новая.\n2. Прикрепление документов: drag&drop в карточку.\n3. Статусы: Новая / В работе / Закрыта."),
    ]
    async with AsyncSessionLocal() as db:
        for title, text in docs:
            existing_doc = await db.execute(
                select(KnowledgeDocument).where(
                    KnowledgeDocument.title == title,
                    KnowledgeDocument.source == "seed",
                )
            )
            if existing_doc.scalar_one_or_none():
                print(f"already indexed: {title}")
                continue
            await index_document(db, title, text, source="seed")
            print(f"indexed: {title}")

    print("Seed completed.")


if __name__ == "__main__":
    asyncio.run(main())
