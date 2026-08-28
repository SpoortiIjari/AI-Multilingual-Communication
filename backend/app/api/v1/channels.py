from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.repositories import channel_repository
from app.services.channels import multi_channel_service

router = APIRouter(
    prefix="/channels",
    tags=["Channels"]
)


# Pydantic Schemas
class ChannelToggleRequest(BaseModel):
    enabled: Optional[bool] = None
    config_status: Optional[str] = None
    provider_info: Optional[str] = None


class ChannelTestRequest(BaseModel):
    channels: Optional[List[str]] = Field(default_factory=list)


class MultiChannelSendRequest(BaseModel):
    campaign_id: int
    channels: List[str]
    recipient_email: Optional[str] = None
    recipient_phone: Optional[str] = None


@router.get("/config")
def get_channel_configurations(db: Session = Depends(get_db)):
    """Fetch configuration and status of all multi-channel communication channels."""
    configs = channel_repository.get_all_configs(db)
    return {
        "count": len(configs),
        "data": configs
    }


@router.patch("/config/{channel_key}")
def update_channel_configuration(
    channel_key: str,
    request: ChannelToggleRequest,
    db: Session = Depends(get_db)
):
    """Update channel enable/disable toggle or provider metadata."""
    updated = channel_repository.update_config(
        db=db,
        channel_key=channel_key,
        enabled=request.enabled,
        config_status=request.config_status,
        provider_info=request.provider_info
    )

    if not updated:
        raise HTTPException(
            status_code=404,
            detail=f"Channel '{channel_key}' not found."
        )

    return {
        "message": f"Channel '{channel_key}' configuration updated successfully.",
        "data": updated
    }


@router.post("/test")
def test_channel_connections(
    request: ChannelTestRequest,
    db: Session = Depends(get_db)
):
    """Test connection status for specified channels without sending a campaign."""
    results = multi_channel_service.test_channels_connection(
        db=db,
        selected_channels=request.channels
    )

    return {
        "message": "Channel connection testing completed.",
        "results": results
    }


@router.post("/send")
def send_multi_channel(
    request: MultiChannelSendRequest,
    db: Session = Depends(get_db)
):
    """Dispatch campaign content across multiple selected communication channels."""
    recipient_info = {
        "email": request.recipient_email,
        "phone": request.recipient_phone
    }

    return multi_channel_service.send_multi_channel_campaign(
        db=db,
        campaign_id=request.campaign_id,
        selected_channels=request.channels,
        recipient_info=recipient_info
    )


@router.get("/web-broadcasts")
def get_web_broadcasts(db: Session = Depends(get_db)):
    """Fetch active web broadcast announcements for portal notification display."""
    broadcasts = channel_repository.get_active_web_broadcasts(db)
    return {
        "count": len(broadcasts),
        "data": broadcasts
    }
