from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import engine
from app.database.base import Base

# Models for SQLAlchemy Table Auto-Creation
from app.models.user import User
from app.models.audience import Audience
from app.models.campaign import Campaign
from app.models.notification import Notification
from app.models.translation import Translation
from app.models.feedback import Feedback
from app.models.template import Template
from app.models.channel import ChannelConfig, ChannelDeliveryLog, WebBroadcast
from app.models.schedule import CampaignSchedule

# API Routers
from app.api.v1 import (
    users,
    audience,
    campaigns,
    notifications,
    delivery,
    translation,
    audio,
    analytics,
    feedback,
    templates,
    dashboard,
    ai,
    compliance,
    channels,
    schedules,
    tracking
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI-Based Multilingual Mass Communication API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(audience.router)
app.include_router(campaigns.router)
app.include_router(notifications.router)
app.include_router(delivery.router)
app.include_router(translation.router)
app.include_router(audio.router)
app.include_router(analytics.router)
app.include_router(feedback.router)
app.include_router(templates.router)
app.include_router(dashboard.router)
app.include_router(ai.router)
app.include_router(compliance.router)
app.include_router(channels.router)
app.include_router(schedules.router)
app.include_router(tracking.router)


@app.on_event("startup")
def start_scheduler_background_thread():
    """Start automated campaign background scheduler and run DB migrations on app startup."""
    try:
        from app.database.migrate import run_migrations
        run_migrations()
    except Exception as e:
        print(f"[Startup Migration Error]: {e}")

    from app.services.scheduler_service import start_background_scheduler
    start_background_scheduler()


@app.get("/")
def home():
    return {"message": "Backend is running successfully!"}
