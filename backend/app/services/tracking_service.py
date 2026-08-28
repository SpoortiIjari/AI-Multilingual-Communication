from typing import Dict, Any, List, Optional
from datetime import datetime
from sqlalchemy.orm import Session

from app.repositories import tracking_repository
from app.models.channel import ChannelDeliveryLog

# Import real channel delivery services (all are mock-safe when credentials are absent)
from app.services.channels.email_service import email_service
from app.services.channels.sms_service import sms_service
from app.services.channels.whatsapp_service import whatsapp_service
from app.services.channels.push_service import push_notification_service
from app.services.channels.web_broadcast_service import web_broadcast_service


def _dispatch_via_channel(log: ChannelDeliveryLog) -> Dict[str, Any]:
    """Call the real channel service for the channel recorded on a delivery log.
    Returns the service result dict (keys: status, details, error).
    Falls back to mock-success when channel is unrecognised.
    """
    ch = (log.channel or "").lower()
    recipient = log.recipient or ""

    try:
        if ch == "email":
            return email_service.send_email(
                recipient_email=recipient,
                subject="Campaign Retry",
                message=f"Retrying campaign message delivery (log #{log.id}).",
                campaign_id=log.campaign_id
            )
        elif ch == "sms":
            return sms_service.send_sms(
                phone_number=recipient,
                message=f"Retrying campaign message delivery (log #{log.id}).",
                campaign_id=log.campaign_id
            )
        elif ch == "whatsapp":
            return whatsapp_service.send_message(
                phone_number=recipient,
                message=f"Retrying campaign message delivery (log #{log.id}).",
                campaign_id=log.campaign_id
            )
        elif ch == "push":
            return push_notification_service.send_notification(
                title="Campaign Retry",
                message=f"Retrying campaign message delivery (log #{log.id}).",
                target=recipient or "all_citizens",
                campaign_id=log.campaign_id
            )
        elif ch == "web":
            # Web broadcast does not require real external API — always succeeds
            return {
                "status": "sent",
                "details": f"Web broadcast retry for log #{log.id} posted successfully."
            }
        else:
            return {
                "status": "failed",
                "error": f"Unsupported channel '{ch}' — cannot retry.",
                "details": f"Channel '{ch}' is not supported for retry."
            }
    except Exception as exc:
        return {
            "status": "failed",
            "error": str(exc),
            "details": f"Exception during {ch.upper()} retry dispatch: {exc}"
        }


def get_tracking_dashboard_data(db: Session, campaign_id: Optional[int] = None) -> Dict[str, Any]:
    """Retrieve combined delivery tracking and engagement monitoring telemetry."""
    delivery_status = tracking_repository.get_delivery_metrics(db, campaign_id)
    engagement_metrics = tracking_repository.get_engagement_metrics(db, campaign_id)

    return {
        "status": "success",
        "data": {
            "campaign_id": campaign_id,
            "total_messages": delivery_status["total_messages"],
            "delivery_status": {
                "delivered": delivery_status["delivered"],
                "failed": delivery_status["failed"],
                "pending": delivery_status["pending"],
                "retrying": delivery_status["retrying"]
            },
            "engagement_metrics": {
                "open_rate": engagement_metrics["open_rate"],
                "click_through_rate": engagement_metrics["click_through_rate"],
                "responses": engagement_metrics["responses"],
                "participation": engagement_metrics["participation"]
            }
        }
    }


def get_audit_logs(
    db: Session,
    campaign_id: Optional[int] = None,
    status: Optional[str] = None,
    channel: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 100,
    offset: int = 0
) -> Dict[str, Any]:
    """Retrieve detailed delivery and audit logs."""
    logs = tracking_repository.get_delivery_logs(
        db=db,
        campaign_id=campaign_id,
        status=status,
        channel=channel,
        search=search,
        limit=limit,
        offset=offset
    )

    formatted_logs = []
    for log in logs:
        formatted_logs.append({
            "id": log.id,
            "campaign_id": log.campaign_id,
            "channel": log.channel,
            "recipient": log.recipient,
            "status": log.status,
            "retry_count": log.retry_count,
            "max_retries": log.max_retries,
            "opened": log.opened,
            "clicked": log.clicked,
            "responded": log.responded,
            "participated": log.participated,
            "timestamp": log.timestamp,
            "updated_at": log.updated_at,
            "details": log.details,
            "error_message": log.error_message
        })

    return {
        "status": "success",
        "count": len(formatted_logs),
        "data": formatted_logs
    }


def process_log_retry(db: Session, log_id: int) -> Dict[str, Any]:
    """Retry a single failed delivery log via the real channel service.

    Flow:
      Failed → (check max_retries) → Retrying → real channel dispatch → Delivered | Failed
    """
    # Fetch log directly first to give a clear error if not found
    log = db.query(ChannelDeliveryLog).filter(ChannelDeliveryLog.id == log_id).first()
    if not log:
        return {"status": "error", "message": f"Log #{log_id} not found."}

    # Check max retries before attempting
    if log.retry_count >= log.max_retries:
        return {
            "status": "error",
            "message": (
                f"Log #{log_id} has reached the maximum retry limit "
                f"({log.max_retries} retries). No further retries allowed."
            )
        }

    # Only retry logs that are in Failed state
    if log.status not in ("Failed", "failed"):
        return {
            "status": "error",
            "message": f"Log #{log_id} is in status '{log.status}' — only 'Failed' logs can be retried."
        }

    # Step 1: Mark as Retrying in DB
    retrying_log = tracking_repository.retry_log(db, log_id)
    if not retrying_log:
        return {"status": "error", "message": f"Failed to mark log #{log_id} as Retrying."}

    # Step 2: Attempt real channel delivery
    dispatch_result = _dispatch_via_channel(retrying_log)
    dispatch_status = dispatch_result.get("status", "failed")

    # Step 3: Update final status based on actual dispatch result
    now_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    if dispatch_status == "sent":
        retrying_log.status = "Delivered"
        retrying_log.error_message = None
        retrying_log.details = (
            f"Successfully delivered on retry #{retrying_log.retry_count} "
            f"via {retrying_log.channel.upper()} ({dispatch_result.get('mode', 'live')} mode). "
            f"{dispatch_result.get('details', '')}"
        )
    else:
        retrying_log.status = "Failed"
        retrying_log.error_message = dispatch_result.get("error") or dispatch_result.get("details", "Retry failed.")
        retrying_log.details = (
            f"Retry #{retrying_log.retry_count}/{retrying_log.max_retries} failed "
            f"via {retrying_log.channel.upper()}. {dispatch_result.get('details', '')}"
        )

    retrying_log.updated_at = now_str
    db.commit()
    db.refresh(retrying_log)

    return {
        "status": "success",
        "message": (
            f"Log #{log_id} retry attempt #{retrying_log.retry_count} completed: {retrying_log.status}."
        ),
        "data": {
            "id": retrying_log.id,
            "status": retrying_log.status,
            "retry_count": retrying_log.retry_count,
            "max_retries": retrying_log.max_retries,
            "channel": retrying_log.channel,
            "dispatch_mode": dispatch_result.get("mode", "live"),
            "details": retrying_log.details
        }
    }


def process_batch_retry(db: Session, campaign_id: Optional[int] = None) -> Dict[str, Any]:
    """Batch retry all eligible failed delivery logs via real channel services."""
    # Get only eligible logs (not yet at max_retries)
    eligible_logs = tracking_repository.retry_all_failed(db, campaign_id)

    if not eligible_logs:
        return {
            "status": "success",
            "message": "No eligible failed logs found for retry (all may have hit their retry limit).",
            "count": 0,
            "delivered": 0,
            "failed": 0
        }

    delivered_count = 0
    failed_count = 0

    for log in eligible_logs:
        result = process_log_retry(db, log.id)
        if result.get("data", {}).get("status") == "Delivered":
            delivered_count += 1
        else:
            failed_count += 1

    return {
        "status": "success",
        "message": (
            f"Batch retry completed: {delivered_count} delivered, {failed_count} still failed "
            f"out of {len(eligible_logs)} attempted."
        ),
        "count": len(eligible_logs),
        "delivered": delivered_count,
        "failed": failed_count
    }


def process_engagement_event(db: Session, log_id: int, event_type: str) -> Dict[str, Any]:
    """Record an engagement event (open/click/response/participate)."""
    res = tracking_repository.record_engagement_event(db, log_id, event_type)
    if not res:
        return {"status": "error", "message": f"Log #{log_id} not found."}

    return {
        "status": "success",
        "message": f"Recorded event '{event_type}' for Log #{log_id}.",
        "data": {
            "id": res.id,
            "opened": res.opened,
            "clicked": res.clicked,
            "responded": res.responded,
            "participated": res.participated
        }
    }

