from fastapi import FastAPI
from app.database.database import engine
from app.database.base import Base
from app.models.user import User
from app.api.v1 import users
from app.models.user import User
from app.models.audience import Audience
from app.models.campaign import Campaign
from app.api.v1 import audience
from app.api.v1 import campaigns
from app.models.notification import Notification
from app.api.v1 import notifications
from app.api.v1 import delivery
from app.models.translation import Translation
from app.api.v1 import translation
from app.api.v1 import audio
from app.api.v1 import analytics
from app.models.feedback import Feedback
from app.api.v1 import feedback
from app.models.template import Template
from app.api.v1 import templates
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import dashboard
from app.api.v1 import ai
from app.api.v1 import compliance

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


@app.get("/")
def home():
    return {"message": "Backend is running successfully!"}
