import json
import uuid
from typing import AsyncGenerator

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.agents.tools import TOOLS, execute_tool
from app.ai.llm.client import LLMClient
from app.models.chat import ChatMessage, ChatSession, MessageRole


async def create_session(db: AsyncSession, user_id: uuid.UUID, title: str | None = None) -> ChatSession:
    session = ChatSession(user_id=user_id, title=title)
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return session


async def list_sessions(db: AsyncSession, user_id: uuid.UUID) -> list[ChatSession]:
    result = await db.execute(
        select(ChatSession).where(ChatSession.user_id == user_id).order_by(ChatSession.created_at.desc())
    )
    return list(result.scalars().all())


async def get_messages(db: AsyncSession, session_id: uuid.UUID, user_id: uuid.UUID) -> list[ChatMessage]:
    # verify ownership
    sess = await db.execute(select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == user_id))
    if sess.scalar_one_or_none() is None:
        return []
    result = await db.execute(
        select(ChatMessage).where(ChatMessage.session_id == session_id).order_by(ChatMessage.created_at)
    )
    return list(result.scalars().all())


async def rename_session(
    db: AsyncSession, session_id: uuid.UUID, user_id: uuid.UUID, title: str
) -> ChatSession | None:
    sess = await db.execute(select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == user_id))
    session = sess.scalar_one_or_none()
    if session is None:
        return None
    session.title = title
    await db.commit()
    await db.refresh(session)
    return session


async def delete_session(db: AsyncSession, session_id: uuid.UUID, user_id: uuid.UUID) -> bool:
    sess = await db.execute(select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == user_id))
    session = sess.scalar_one_or_none()
    if session is None:
        return False
    await db.delete(session)
    await db.commit()
    return True


async def stream_chat(session_id: uuid.UUID, user_message: str, db: AsyncSession, user_id: uuid.UUID) -> AsyncGenerator[str, None]:
    """Yield SSE-formatted chunks."""
    # verify session ownership
    sess_result = await db.execute(select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == user_id))
    session = sess_result.scalar_one_or_none()
    if session is None:
        yield 'data: {"error": "Session not found"}\n\n'
        return

    # save user message
    db.add(ChatMessage(session_id=session_id, role=MessageRole.user, content=user_message))
    await db.commit()

    # build message history
    msgs_result = await db.execute(
        select(ChatMessage).where(ChatMessage.session_id == session_id).order_by(ChatMessage.created_at)
    )
    history = msgs_result.scalars().all()
    messages = [{"role": m.role.value, "content": m.content or ""} for m in history]

    client = LLMClient()
    # system prompt
    messages.insert(0, {"role": "system", "content": "You are a helpful AI assistant. Use tools when needed. Answer in Russian."})

    # function-calling loop
    max_iterations = 5
    for _ in range(max_iterations):
        resp = await client.chat_with_tools(messages, TOOLS)
        choice = resp.choices[0]
        msg = choice.message

        if msg.tool_calls:
            # save assistant tool_calls
            tool_calls_data = [{"id": tc.id, "name": tc.function.name, "arguments": tc.function.arguments} for tc in msg.tool_calls]
            db.add(ChatMessage(session_id=session_id, role=MessageRole.assistant, content=msg.content, tool_calls={"calls": tool_calls_data}))
            await db.commit()

            messages.append({"role": "assistant", "content": msg.content or "", "tool_calls": [{"id": tc.id, "type": "function", "function": {"name": tc.function.name, "arguments": tc.function.arguments}} for tc in msg.tool_calls]})

            for tc in msg.tool_calls:
                args = json.loads(tc.function.arguments) if tc.function.arguments else {}
                result = await execute_tool(tc.function.name, args, db, user_id)
                db.add(ChatMessage(session_id=session_id, role=MessageRole.tool, content=result, tool_calls={"tool_call_id": tc.id, "name": tc.function.name}))
                await db.commit()
                messages.append({"role": "tool", "tool_call_id": tc.id, "content": result})
                yield f'data: {json.dumps({"type": "tool_result", "name": tc.function.name, "result": result}, ensure_ascii=False)}\n\n'
            continue

        # final answer
        answer = msg.content or ""
        db.add(ChatMessage(session_id=session_id, role=MessageRole.assistant, content=answer))
        await db.commit()

        # stream answer in chunks (simulate streaming)
        for chunk in _chunk_text(answer):
            yield f'data: {json.dumps({"type": "content", "content": chunk}, ensure_ascii=False)}\n\n'
        yield 'data: {"type": "done"}\n\n'
        return

    yield 'data: {"type": "done", "note": "max iterations reached"}\n\n'


def _chunk_text(text: str, size: int = 40) -> list[str]:
    if not text:
        return []
    chunks = []
    for i in range(0, len(text), size):
        chunks.append(text[i:i + size])
    return chunks
