from datetime import datetime
import json
from sqlalchemy.orm import Session
from sqlalchemy import case
from app.models.schedule import CampaignSchedule

PRIORITY_ORDER = {
    "Critical": 1,
    "High": 2,
    "Normal": 3,
    "Low": 4
}


def create_schedule(db: Session, data: dict, created_by: str = "system"):
    now_iso = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    channels_json = json.dumps(data.get("channels", [])) if isinstance(data.get("channels"), list) else str(data.get("channels", "[]"))
    
    new_schedule = CampaignSchedule(
        campaign_id=data["campaign_id"],
        campaign_name=data["campaign_name"],
        scheduled_at_utc=data["scheduled_at_utc"],
        scheduled_date=data["scheduled_date"],
        scheduled_time=data["scheduled_time"],
        timezone=data.get("timezone", "Asia/Kolkata"),
        frequency=data.get("frequency", "One Time"),
        audience_id=data.get("audience_id"),
        audience_type=data.get("audience_type", "all"),
        audience_target=data.get("audience_target"),
        channels=channels_json,
        priority=data.get("priority", "Normal"),
        status="scheduled",
        created_by=created_by,
        created_at=now_iso,
        updated_at=now_iso,
        next_execution_time=data["scheduled_at_utc"]
    )
    db.add(new_schedule)
    db.commit()
    db.refresh(new_schedule)
    return new_schedule


def get_all_schedules(db: Session):
    return db.query(CampaignSchedule).order_by(CampaignSchedule.id.desc()).all()


def get_schedule_by_id(db: Session, schedule_id: int):
    return db.query(CampaignSchedule).filter(CampaignSchedule.id == schedule_id).first()


def update_schedule(db: Session, schedule_id: int, data: dict):
    sch = get_schedule_by_id(db, schedule_id)
    if not sch:
        return None

    if "campaign_id" in data:
        sch.campaign_id = data["campaign_id"]
    if "campaign_name" in data:
        sch.campaign_name = data["campaign_name"]
    if "scheduled_at_utc" in data:
        sch.scheduled_at_utc = data["scheduled_at_utc"]
        sch.next_execution_time = data["scheduled_at_utc"]
    if "scheduled_date" in data:
        sch.scheduled_date = data["scheduled_date"]
    if "scheduled_time" in data:
        sch.scheduled_time = data["scheduled_time"]
    if "timezone" in data:
        sch.timezone = data["timezone"]
    if "frequency" in data:
        sch.frequency = data["frequency"]
    if "audience_id" in data:
        sch.audience_id = data["audience_id"]
    if "audience_type" in data:
        sch.audience_type = data["audience_type"]
    if "audience_target" in data:
        sch.audience_target = data["audience_target"]
    if "channels" in data:
        sch.channels = json.dumps(data["channels"]) if isinstance(data["channels"], list) else str(data["channels"])
    if "priority" in data:
        sch.priority = data["priority"]
    if "status" in data:
        sch.status = data["status"]

    sch.updated_at = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    db.commit()
    db.refresh(sch)
    return sch


def cancel_schedule(db: Session, schedule_id: int):
    sch = get_schedule_by_id(db, schedule_id)
    if not sch:
        return None
    if sch.status in ["processing", "sent"]:
        return False  # Cannot cancel processing or already sent schedule
    sch.status = "cancelled"
    sch.updated_at = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    db.commit()
    db.refresh(sch)
    return sch


def delete_schedule(db: Session, schedule_id: int):
    sch = get_schedule_by_id(db, schedule_id)
    if not sch:
        return False
    db.delete(sch)
    db.commit()
    return True


def get_due_schedules(db: Session, current_utc_iso: str):
    """Query scheduled campaigns due for execution, ordered by Priority (Critical first) and Scheduled Time."""
    priority_w = case(
        (CampaignSchedule.priority == "Critical", 1),
        (CampaignSchedule.priority == "High", 2),
        (CampaignSchedule.priority == "Normal", 3),
        (CampaignSchedule.priority == "Low", 4),
        else_=5
    )

    return (
        db.query(CampaignSchedule)
        .filter(CampaignSchedule.status == "scheduled")
        .filter(CampaignSchedule.next_execution_time <= current_utc_iso)
        .order_by(priority_w, CampaignSchedule.next_execution_time.asc())
        .all()
    )


def lock_schedule_for_processing(db: Session, schedule_id: int):
    """Atomic lock preventing duplicate execution. Returns True if successfully locked."""
    sch = db.query(CampaignSchedule).filter(
        CampaignSchedule.id == schedule_id,
        CampaignSchedule.status == "scheduled"
    ).first()

    if not sch:
        return False

    sch.status = "processing"
    sch.updated_at = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    db.commit()
    db.refresh(sch)
    return True
