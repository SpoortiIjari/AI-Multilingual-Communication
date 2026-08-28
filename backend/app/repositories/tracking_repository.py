from datetime import datetime
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app.models.channel import ChannelDeliveryLog
from app.models.campaign import Campaign


def seed_demo_tracking_data(db: Session):
    """Seed comprehensive demo tracking logs if database contains insufficient logs."""
    count = db.query(ChannelDeliveryLog).count()
    if count >= 20:
        return

    now_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")

    # Get or default campaign IDs
    campaigns = db.query(Campaign).all()
    camp_id = campaigns[0].id if campaigns else 1

    channels = ["email", "sms", "whatsapp", "push", "web"]

    demo_logs = []

    # 1. Delivered logs (95 total per batch pattern)
    for i in range(1, 96):
        ch = channels[i % len(channels)]
        demo_logs.append(ChannelDeliveryLog(
            campaign_id=camp_id,
            channel=ch,
            recipient=f"user_{i}@example.com" if ch == "email" else f"+9198765432{i:02d}",
            status="Delivered",
            timestamp=now_str,
            updated_at=now_str,
            retry_count=0,
            max_retries=3,
            opened=(i <= 85),        # ~85% Open Rate
            clicked=(i <= 32),       # ~32% CTR
            responded=(i <= 11),     # ~11% Responses
            participated=(i <= 7),   # ~7% Participation
            details=f"Successfully delivered via {ch.upper()} provider."
        ))

    # 2. Failed logs (3 total per batch pattern)
    for i in range(1, 4):
        ch = channels[(i + 1) % len(channels)]
        demo_logs.append(ChannelDeliveryLog(
            campaign_id=camp_id,
            channel=ch,
            recipient=f"failed_user_{i}@example.com" if ch == "email" else f"+9199999000{i:02d}",
            status="Failed",
            timestamp=now_str,
            updated_at=now_str,
            retry_count=1,
            max_retries=3,
            opened=False,
            clicked=False,
            responded=False,
            participated=False,
            details="Carrier connection timeout.",
            error_message="HTTP 504 Gateway Timeout during dispatch attempt."
        ))

    # 3. Pending logs (2 total)
    for i in range(1, 3):
        ch = channels[(i + 2) % len(channels)]
        demo_logs.append(ChannelDeliveryLog(
            campaign_id=camp_id,
            channel=ch,
            recipient=f"pending_user_{i}@example.com" if ch == "email" else f"+9198888000{i:02d}",
            status="Pending",
            timestamp=now_str,
            updated_at=now_str,
            retry_count=0,
            max_retries=3,
            opened=False,
            clicked=False,
            responded=False,
            participated=False,
            details="Message queued at SMS gateway."
        ))

    # 4. Retrying logs (1 total)
    demo_logs.append(ChannelDeliveryLog(
        campaign_id=camp_id,
        channel="sms",
        recipient="+919777700001",
        status="Retrying",
        timestamp=now_str,
        updated_at=now_str,
        retry_count=2,
        max_retries=3,
        opened=False,
        clicked=False,
        responded=False,
        participated=False,
        details="Attempting automatic retry 2/3.",
        error_message="Previous attempt failed: Network busy."
    ))

    db.bulk_save_objects(demo_logs)
    db.commit()


def get_delivery_metrics(db: Session, campaign_id: Optional[int] = None) -> Dict[str, Any]:
    """Calculate counts and percentages for Delivered, Failed, Pending, and Retrying."""
    seed_demo_tracking_data(db)

    query = db.query(ChannelDeliveryLog)
    if campaign_id:
        query = query.filter(ChannelDeliveryLog.campaign_id == campaign_id)

    total_count = query.count() or 1

    delivered_cnt = query.filter(ChannelDeliveryLog.status == "Delivered").count()
    failed_cnt = query.filter(ChannelDeliveryLog.status == "Failed").count()
    pending_cnt = query.filter(ChannelDeliveryLog.status == "Pending").count()
    retrying_cnt = query.filter(ChannelDeliveryLog.status == "Retrying").count()

    def calc_pct(cnt: int) -> float:
        return round((cnt / total_count) * 100, 1)

    return {
        "total_messages": total_count,
        "delivered": {
            "count": delivered_cnt,
            "percentage": calc_pct(delivered_cnt)
        },
        "failed": {
            "count": failed_cnt,
            "percentage": calc_pct(failed_cnt)
        },
        "pending": {
            "count": pending_cnt,
            "percentage": calc_pct(pending_cnt)
        },
        "retrying": {
            "count": retrying_cnt,
            "percentage": calc_pct(retrying_cnt)
        }
    }


def get_engagement_metrics(db: Session, campaign_id: Optional[int] = None) -> Dict[str, Any]:
    """Calculate counts and percentages for Open Rate, CTR, Responses, and Participation."""
    seed_demo_tracking_data(db)

    query = db.query(ChannelDeliveryLog)
    if campaign_id:
        query = query.filter(ChannelDeliveryLog.campaign_id == campaign_id)

    total_count = query.count() or 1

    opened_cnt = query.filter(ChannelDeliveryLog.opened == True).count()
    clicked_cnt = query.filter(ChannelDeliveryLog.clicked == True).count()
    responded_cnt = query.filter(ChannelDeliveryLog.responded == True).count()
    participated_cnt = query.filter(ChannelDeliveryLog.participated == True).count()

    def calc_pct(cnt: int) -> float:
        return round((cnt / total_count) * 100, 1)

    return {
        "total_messages": total_count,
        "open_rate": {
            "count": opened_cnt,
            "percentage": calc_pct(opened_cnt)
        },
        "click_through_rate": {
            "count": clicked_cnt,
            "percentage": calc_pct(clicked_cnt)
        },
        "responses": {
            "count": responded_cnt,
            "percentage": calc_pct(responded_cnt)
        },
        "participation": {
            "count": participated_cnt,
            "percentage": calc_pct(participated_cnt)
        }
    }


def get_delivery_logs(
    db: Session,
    campaign_id: Optional[int] = None,
    status: Optional[str] = None,
    channel: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 100,
    offset: int = 0
) -> List[ChannelDeliveryLog]:
    """Retrieve detailed delivery and audit logs with optional filtering and search."""
    seed_demo_tracking_data(db)

    query = db.query(ChannelDeliveryLog)

    if campaign_id:
        query = query.filter(ChannelDeliveryLog.campaign_id == campaign_id)
    if status and status.lower() != "all":
        query = query.filter(func.lower(ChannelDeliveryLog.status) == status.lower())
    if channel and channel.lower() != "all":
        query = query.filter(func.lower(ChannelDeliveryLog.channel) == channel.lower())
    if search:
        s = f"%{search}%"
        query = query.filter(or_(
            ChannelDeliveryLog.recipient.like(s),
            ChannelDeliveryLog.channel.like(s),
            ChannelDeliveryLog.details.like(s),
            ChannelDeliveryLog.error_message.like(s)
        ))

    return query.order_by(ChannelDeliveryLog.id.desc()).offset(offset).limit(limit).all()


def record_engagement_event(db: Session, log_id: int, event_type: str) -> Optional[ChannelDeliveryLog]:
    """Record an engagement event ('open', 'click', 'response', 'participate') on a log entry."""
    log = db.query(ChannelDeliveryLog).filter(ChannelDeliveryLog.id == log_id).first()
    if not log:
        return None

    evt = event_type.lower()
    now_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")

    if evt in ["open", "opened"]:
        log.opened = True
    elif evt in ["click", "clicked"]:
        log.opened = True  # Clicking implies opening
        log.clicked = True
    elif evt in ["response", "responded"]:
        log.opened = True
        log.responded = True
    elif evt in ["participate", "participated"]:
        log.opened = True
        log.clicked = True
        log.participated = True

    log.updated_at = now_str
    db.commit()
    db.refresh(log)
    return log


def retry_log(db: Session, log_id: int) -> Optional[ChannelDeliveryLog]:
    """Mark a failed delivery log as Retrying and increment retry count.
    
    NOTE: The actual channel dispatch is performed by tracking_service.process_log_retry().
    This function only updates DB state to Retrying — do not call it directly for retries.
    Returns None if log not found or max_retries already reached.
    """
    log = db.query(ChannelDeliveryLog).filter(ChannelDeliveryLog.id == log_id).first()
    if not log:
        return None

    # Enforce retry limit
    if log.retry_count >= log.max_retries:
        return None  # Max retries exceeded — caller handles the error response

    now_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    log.retry_count += 1
    log.status = "Retrying"
    log.updated_at = now_str
    log.details = f"Retry attempt #{log.retry_count}/{log.max_retries} initiated at {now_str}."
    db.commit()
    db.refresh(log)
    return log


def retry_all_failed(db: Session, campaign_id: Optional[int] = None) -> List[ChannelDeliveryLog]:
    """Return all failed delivery logs that are eligible for retry (have not hit max_retries).
    
    NOTE: Actual channel dispatch is performed by tracking_service.process_batch_retry().
    This function only queries eligible logs — do not call it directly for dispatch.
    """
    query = db.query(ChannelDeliveryLog).filter(ChannelDeliveryLog.status == "Failed")
    if campaign_id:
        query = query.filter(ChannelDeliveryLog.campaign_id == campaign_id)

    # Only return logs that have not hit their retry limit
    failed_logs = [
        log for log in query.all()
        if log.retry_count < log.max_retries
    ]
    return failed_logs
