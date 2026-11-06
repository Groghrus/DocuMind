import json
import uuid
from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from app.services import document_service, knowledge_service, llm_service, n8n_service


# OpenAI function-calling tool definitions
TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "search_knowledge_base",
            "description": "Search the corporate knowledge base for relevant information.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Search query"},
                    "limit": {"type": "integer", "description": "Max results", "default": 5},
                },
                "required": ["query"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "search_user_documents",
            "description": "Search the current user's uploaded documents.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Search query"},
                },
                "required": ["query"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "extract_document_fields",
            "description": "Extract structured fields from a document by its ID.",
            "parameters": {
                "type": "object",
                "properties": {
                    "document_id": {"type": "string", "description": "Document UUID"},
                },
                "required": ["document_id"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "create_task",
            "description": "Create a task for the user.",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {"type": "string", "description": "Task title"},
                    "description": {"type": "string", "description": "Task description"},
                },
                "required": ["title"],
            },
        },
    },
]


async def execute_tool(name: str, arguments: dict[str, Any], db: AsyncSession, user_id: uuid.UUID) -> str:
    """Execute a tool call and return a JSON string result."""
    try:
        if name == "search_knowledge_base":
            query = arguments["query"]
            limit = arguments.get("limit", 5)
            hits = await knowledge_service.search_knowledge(query, limit=limit)
            return json.dumps({"hits": hits}, ensure_ascii=False, default=str)

        if name == "search_user_documents":
            query = arguments["query"]
            docs = await document_service.list_documents(db, user_id)
            # simple keyword filter
            results = []
            for d in docs:
                if d.extracted_text and query.lower() in (d.extracted_text or "").lower():
                    results.append({"id": str(d.id), "filename": d.filename, "snippet": (d.extracted_text or "")[:300]})
            return json.dumps({"results": results}, ensure_ascii=False, default=str)

        if name == "extract_document_fields":
            doc_id = uuid.UUID(arguments["document_id"])
            doc = await document_service.get_document(db, doc_id, user_id)
            if doc is None:
                return json.dumps({"error": "Document not found"})
            if not doc.fields:
                fields = await llm_service.extract_fields(doc.extracted_text or "")
                doc.fields = fields.model_dump()
                await db.commit()
            return json.dumps({"fields": doc.fields}, ensure_ascii=False, default=str)

        if name == "create_task":
            from app.models.task import Task
            task = Task(user_id=user_id, title=arguments["title"], description=arguments.get("description"))
            db.add(task)
            await db.commit()
            await db.refresh(task)
            return json.dumps({"status": "task_created", "id": str(task.id), "title": task.title}, ensure_ascii=False)

        return json.dumps({"error": f"Unknown tool: {name}"})
    except Exception as exc:  # noqa: BLE001
        return json.dumps({"error": str(exc)})
