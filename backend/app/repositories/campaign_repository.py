from sqlalchemy.orm import Session
from app.models.campaign import Campaign
from app.schemas.campaign_schema import CampaignCreate
from app.models.audience import Audience
from app.models.notification import Notification
from app.models.template import Template


def create_campaign(db: Session, campaign: CampaignCreate, created_by: str):
    # Save campaign
    new_campaign = Campaign(
        title=campaign.title,
        message=campaign.message,
        campaign_type=campaign.campaign_type,
        district=campaign.district,
        language=campaign.language,
        category=campaign.category,
        status="Draft",
        created_by=created_by
    )

    db.add(new_campaign)
    db.commit()
    db.refresh(new_campaign)

    # Find matching audience
    matching_audience = db.query(Audience).filter(
        Audience.district == campaign.district,
        Audience.category == campaign.category
    ).all()

    notifications_created = 0

    # Create notifications with optional translation and audio
    for person in matching_audience:
        audio_path = None

        try:
            from app.services.translation_service import translate_text
            from app.services.audio_service import generate_audio
            from app.schemas.translation_schema import TranslationRequest

            # Translate campaign message into audience language
            translation_request = TranslationRequest(
                text=campaign.message,
                source_language=campaign.language,
                target_language=person.language
            )

            translated = translate_text(db, translation_request)

            # Generate audio from translated message
            audio = generate_audio(translated.translated_text, person.language)
            audio_path = audio.get("audio_file")
        except Exception:
            # Translation/audio is optional — campaign still succeeds without it
            pass

        notification = Notification(
            campaign_id=new_campaign.id,
            audience_id=person.id,
            status="Pending",
            delivery_type="Audio",
            audio_path=audio_path
        )

        db.add(notification)
        db.commit()
        notifications_created += 1

    return {
        "message": "Campaign created successfully!",
        "campaign": new_campaign,
        "notifications_created": notifications_created,
        "audio_generated": notifications_created > 0
    }


def get_all_campaigns(db: Session):
    return db.query(Campaign).all()


def get_campaign_by_id(db: Session, campaign_id: int):
    return db.query(Campaign).filter(
        Campaign.id == campaign_id
    ).first()


def update_campaign(db: Session, db_campaign, campaign: CampaignCreate):
    db_campaign.title = campaign.title
    db_campaign.message = campaign.message
    db_campaign.campaign_type = campaign.campaign_type
    db_campaign.district = campaign.district
    db_campaign.language = campaign.language
    db_campaign.category = campaign.category

    db.commit()
    db.refresh(db_campaign)

    return db_campaign


def delete_campaign(db: Session, db_campaign):
    db.delete(db_campaign)
    db.commit()


def create_campaign_from_template(db, request, created_by):

    template = db.query(Template).filter(
        Template.id == request.template_id
    ).first()

    if not template:
        return None

    campaign = Campaign(
        title=template.title,
        message=template.content,
        campaign_type=template.campaign_type,
        language=template.language,
        district=request.district,
        category=request.category,
        status="Draft",
        created_by=created_by
    )

    db.add(campaign)
    db.commit()
    db.refresh(campaign)

    return campaign
