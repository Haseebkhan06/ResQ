import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import Base, engine
from app import models  # noqa: F401  (ensures every model is registered before create_all)
from app.routes import auth, requests, rescuers, sync, users

os.makedirs(settings.upload_dir, exist_ok=True)

# For the prototype, tables are created directly from the SQLAlchemy models
# on startup. A migration tool (e.g. Alembic) should replace this once the
# schema needs to evolve without dropping data.
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="RESQ Backend",
    description=(
        "Synchronization, persistence, and management layer for the RESQ "
        "disaster emergency communication app. BLE remains the primary "
        "offline communication mechanism; this backend reconciles data "
        "once connectivity becomes available."
    ),
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(rescuers.router)
app.include_router(requests.router)
app.include_router(sync.router)


@app.get("/", tags=["health"])
def health_check():
    return {"status": "ok", "service": "resq-backend"}
