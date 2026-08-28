from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.campaign_schema import CampaignCreate
from app.services import campaign_service
from app.schemas.status_schema import CampaignStatusUpdate
from app.services.campaign_service import update_campaign_status
from app.schemas.template_campaign_schema import CampaignFromTemplate
from app.services.campaign_service import create_campaign_using_template
from app.auth.dependencies import get_current_user
from app.auth.permissions import (
    admin_required,
    admin_or_manager_required,
    authenticated_user_required
)
router = APIRouter(
    prefix="/campaign",
    tags=["Campaign"]
)


@router.post("/")
def create_campaign(
    campaign: CampaignCreate,
    db: Session = Depends(get_db),
    current_user=Depends(admin_or_manager_required)
):

    return campaign_service.create_campaign(
        db,
        campaign,
        current_user
    )


@router.get("/")
def get_all_campaigns(
    db: Session = Depends(get_db)
):
    return campaign_service.get_all_campaigns(db)


@router.get("/{campaign_id}")
def get_campaign_by_id(
    campaign_id: int,
    db: Session = Depends(get_db)
):
    return campaign_service.get_campaign_by_id(
        db,
        campaign_id
    )


@router.put("/{campaign_id}")
def update_campaign(
    campaign_id: int,
    campaign: CampaignCreate,
    db: Session = Depends(get_db)
):
    return campaign_service.update_campaign(
        db,
        campaign_id,
        campaign
    )


@router.delete("/{campaign_id}")
def delete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(admin_required)
):
    return campaign_service.delete_campaign(
        db,
        campaign_id
    )


@router.patch("/{campaign_id}/status")
def change_campaign_status(
    campaign_id: int,
    request: CampaignStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(admin_or_manager_required)
):
    return update_campaign_status(
        db,
        campaign_id,
        request.status
    )


@router.post("/from-template")
def create_from_template(
    request: CampaignFromTemplate,
    db: Session = Depends(get_db),
    current_user=Depends(admin_or_manager_required)
):
    return create_campaign_using_template(
        db,
        request,
        current_user
    )


@router.post("/send-multi-channel")
def send_multi_channel_campaign(
    request: dict,
    db: Session = Depends(get_db)
):
    from app.services.channels.multi_channel_service import send_multi_channel_campaign
    campaign_id = request.get("campaign_id")
    channels = request.get("channels", [])
    recipient_info = {
        "email": request.get("recipient_email"),
        "phone": request.get("recipient_phone")
    }
    return send_multi_channel_campaign(
        db=db,
        campaign_id=campaign_id,
        selected_channels=channels,
        recipient_info=recipient_info
    )

