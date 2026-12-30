import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routers import admin, auth, chat, dashboard, documents, knowledge, tasks, webhooks
from app.core.config import settings

logger = logging.getLogger("documind")

app = FastAPI(title=settings.app_name, version="0.2.1")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=r"^https://[a-z0-9-]+-groghrus-projects\.vercel\.app$",
    allow_credentials=True,
    allow_headers=["*"],
    allow_methods=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """ServerErrorMiddleware sits above CORS middleware, so 500 responses
    would otherwise lack Access-Control-Allow-Origin and surface as CORS errors
    in the browser. Add the headers manually for allowed origins.
    """
    logger.exception("Unhandled exception on %s %s", request.method, request.url.path)
    response = JSONResponse(status_code=500, content={"detail": "Internal Server Error"})
    origin = request.headers.get("origin")
    allowed_origin = bool(origin and origin in settings.cors_origins_list)
    if origin and not allowed_origin:
        import re
        allowed_origin = bool(re.match(r"^https://[a-z0-9-]+-groghrus-projects\.vercel\.app$", origin))
    if allowed_origin and origin:
        response.headers["Access-Control-Allow-Origin"] = origin
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Vary"] = "Origin"
    return response


app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(dashboard.router)
app.include_router(documents.router)
app.include_router(knowledge.router)
app.include_router(chat.router)
app.include_router(tasks.router)
app.include_router(webhooks.router)


@app.get("/health")
@app.get("/api/health")
async def health():
    return {"status": "ok", "app": settings.app_name, "env": settings.app_env}
