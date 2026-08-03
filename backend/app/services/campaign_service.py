from app.schemas.template_campaign_schema import CampaignFromTemplate
from app.schemas.campaign_status_schema import CampaignStatusUpdate
from fastapi import HTTPException
from app.repositories import campaign_repository


def create_campaign(db, campaign, current_user):
    return campaign_repository.create_campaign(
        db,
        campaign,
        current_user["email"]
    )


def get_all_campaigns(db):
    campaigns = campaign_repository.get_all_campaigns(db)

    return {
        "count": len(campaigns),
        "data": campaigns
    }


def get_campaign_by_id(db, campaign_id):
    campaign = campaign_repository.get_campaign_by_id(
        db,
        campaign_id
    )

    if not campaign:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    return campaign


def update_campaign(db, campaign_id, campaign):
    db_campaign = campaign_repository.get_campaign_by_id(
        db,
        campaign_id
    )

    if not db_campaign:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    return campaign_repository.update_campaign(
        db,
        db_campaign,
        campaign
    )


def delete_campaign(db, campaign_id):
    db_campaign = campaign_repository.get_campaign_by_id(
        db,
        campaign_id
    )

    if not db_campaign:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    campaign_repository.delete_campaign(
        db,
        db_campaign
    )

    return {
        "message": "Campaign deleted successfully!"
    }


def update_campaign_status(db, campaign_id, status_data: CampaignStatusUpdate):
    campaign = campaign_repository.get_campaign_by_id(db, campaign_id)

    if not campaign:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    campaign.status = status_data.status

    db.commit()
    db.refresh(campaign)

    return {
        "message": "Campaign status updated successfully!",
        "campaign": campaign
    }


def update_campaign_status(db, campaign_id, status):
    campaign = campaign_repository.get_campaign_by_id(
        db,
        campaign_id
    )

    if not campaign:
        raise HTTPException(
            status_code=404,
            detail="Campaign not found"
        )

    allowed_status = [
        "Draft",
        "Review",
        "Scheduled",
        "Sent"
    ]

    if status not in allowed_status:
        raise HTTPException(
            status_code=400,
            detail="Invalid status"
        )

    campaign.status = status

    db.commit()
    db.refresh(campaign)

    return {
        "message": "Campaign status updated successfully!",
        "campaign": campaign
    }


def create_campaign_using_template(
    db,
    request: CampaignFromTemplate,
    current_user
):

    campaign = campaign_repository.create_campaign_from_template(
        db,
        request,
        current_user["email"]
    )

    if not campaign:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )

    return {
        "message": "Campaign created from template successfully!",
        "campaign": campaign
    }
