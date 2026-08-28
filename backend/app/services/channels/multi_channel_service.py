from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.repositories import campaign_repository, channel_repository
from app.services.channels.email_service import email_service
from app.services.channels.sms_service import sms_service
from app.services.channels.whatsapp_service import whatsapp_service
from app.services.channels.push_service import push_notification_service
from app.services.channels.web_broadcast_service import web_broadcast_service


def test_channels_connection(db: Session, selected_channels: list):
    """Test connection status for specified or all channels."""
    if not selected_channels:
        selected_channels = ["email", "sms", "whatsapp", "push", "web"]

    results = {}
    configs = {c.channel_key: c for c in channel_repository.get_all_configs(db)}

    for channel_key in selected_channels:
        key = channel_key.lower().strip()
        cfg = configs.get(key)

        if not cfg:
            results[key] = {
                "status": "failed",
                "message": f"Channel '{key}' is unknown or not supported."
            }
            continue

        if not cfg.enabled:
            results[key] = {
                "status": "failed",
                "message": f"Channel '{cfg.channel_name}' is currently disabled by administrator."
            }
            continue

        if key == "email":
            res = email_service.test_connection()
        elif key == "sms":
            res = sms_service.test_connection()
        elif key == "whatsapp":
            res = whatsapp_service.test_connection()
        elif key == "push":
            res = push_notification_service.test_connection()
        elif key == "web":
            res = web_broadcast_service.test_connection()
        else:
            res = {"status": "failed", "message": f"Unsupported channel: {key}"}

        results[key] = res

    return results


def send_multi_channel_campaign(db: Session, campaign_id: int, selected_channels: list, recipient_info: dict = None):
    """Dispatch campaign content across multiple selected communication channels."""
    # 1. Validate channel selection
    if not selected_channels or len(selected_channels) == 0:
        raise HTTPException(
            status_code=400,
            detail="Please select at least one communication channel."
        )

    # 2. Validate campaign exists
    campaign = campaign_repository.get_campaign_by_id(db, campaign_id)
    if not campaign:
        raise HTTPException(
            status_code=404,
            detail=f"Campaign with ID {campaign_id} not found."
        )

    # Clean channel list
    normalized_channels = [c.lower().strip() for c in selected_channels]
    
    # Fetch DB channel configurations
    configs = {c.channel_key: c for c in channel_repository.get_all_configs(db)}

    channel_results = {}
    sent_count = 0
    failed_count = 0

    recipient_email = recipient_info.get("email") if recipient_info else None
    recipient_phone = recipient_info.get("phone") if recipient_info else None

    # Process each selected channel
    for ch_key in normalized_channels:
        cfg = configs.get(ch_key)

        # Check if channel is enabled
        if not cfg or not cfg.enabled:
            channel_results[ch_key] = {
                "status": "failed",
                "message": f"Channel '{ch_key}' is disabled." if cfg else f"Unknown channel '{ch_key}'."
            }
            channel_repository.log_delivery(
                db=db,
                campaign_id=campaign.id,
                channel=ch_key,
                recipient=None,
                status="failed",
                details="Channel disabled or missing",
                error_message="Channel is disabled by administrator"
            )
            failed_count += 1
            continue

        try:
            if ch_key == "email":
                res = email_service.send_email(
                    recipient_email=recipient_email,
                    subject=campaign.title,
                    message=campaign.message,
                    campaign_id=campaign.id
                )
            elif ch_key == "sms":
                res = sms_service.send_sms(
                    phone_number=recipient_phone,
                    message=f"{campaign.title}: {campaign.message}",
                    campaign_id=campaign.id
                )
            elif ch_key == "whatsapp":
                res = whatsapp_service.send_message(
                    phone_number=recipient_phone,
                    message=f"📢 *{campaign.title}*\n\n{campaign.message}",
                    campaign_id=campaign.id
                )
            elif ch_key == "push":
                res = push_notification_service.send_notification(
                    title=campaign.title,
                    message=campaign.message,
                    target=campaign.district or "all_citizens",
                    campaign_id=campaign.id
                )
            elif ch_key == "web":
                res = web_broadcast_service.broadcast(
                    db=db,
                    campaign_id=campaign.id,
                    title=campaign.title,
                    message=campaign.message,
                    category=campaign.category,
                    district=campaign.district
                )
            else:
                res = {
                    "status": "failed",
                    "details": f"Channel '{ch_key}' is not implemented."
                }

            status = res.get("status", "failed")
            if status == "sent":
                sent_count += 1
            else:
                failed_count += 1

            channel_results[ch_key] = res

            # Record log entry in DB
            channel_repository.log_delivery(
                db=db,
                campaign_id=campaign.id,
                channel=ch_key,
                recipient=res.get("recipient"),
                status=status,
                details=res.get("details"),
                error_message=res.get("error") or res.get("message")
            )

        except Exception as e:
            failed_count += 1
            channel_results[ch_key] = {
                "status": "failed",
                "message": str(e)
            }
            channel_repository.log_delivery(
                db=db,
                campaign_id=campaign.id,
                channel=ch_key,
                recipient=None,
                status="failed",
                error_message=str(e)
            )

    # Determine overall status
    if sent_count > 0 and failed_count == 0:
        overall_status = "success"
    elif sent_count > 0 and failed_count > 0:
        overall_status = "partial_success"
    else:
        overall_status = "failed"

    # Update campaign status to Sent if at least one channel sent successfully
    if sent_count > 0:
        campaign.status = "Sent"
        db.commit()
        db.refresh(campaign)

    return {
        "campaign_id": campaign.id,
        "campaign_title": campaign.title,
        "overall_status": overall_status,
        "channels": channel_results
    }
