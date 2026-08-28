import json
import threading
import time
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.database.database import SessionLocal
from app.repositories import campaign_repository, schedule_repository
from app.services.channels import multi_channel_service


def parse_datetime_to_utc(date_str: str, time_str: str, tz_name: str = "Asia/Kolkata") -> str:
    """Convert local date and time in given IANA timezone into UTC ISO string ('YYYY-MM-DD HH:MM:SS').
    Uses zoneinfo.ZoneInfo for correct DST-aware conversion across all standard IANA timezone names.
    """
    try:
        tz = ZoneInfo(tz_name)
    except (ZoneInfoNotFoundError, KeyError):
        # Fallback to Asia/Kolkata if the timezone name is unrecognised
        tz = ZoneInfo("Asia/Kolkata")

    dt_string = f"{date_str.strip()} {time_str.strip()}"
    try:
        local_naive = datetime.strptime(dt_string, "%Y-%m-%d %H:%M")
    except ValueError:
        try:
            local_naive = datetime.strptime(dt_string, "%Y-%m-%d %H:%M:%S")
        except ValueError:
            local_naive = datetime.strptime(f"{date_str.strip()} 10:00", "%Y-%m-%d %H:%M")

    # Attach the IANA timezone then convert to UTC
    local_aware = local_naive.replace(tzinfo=tz)
    utc_dt = local_aware.astimezone(timezone.utc)
    return utc_dt.strftime("%Y-%m-%d %H:%M:%S")




def calculate_next_execution_time(frequency: str, current_utc_str: str) -> str:
    """Calculate the next execution timestamp for recurring campaigns."""
    dt = datetime.strptime(current_utc_str, "%Y-%m-%d %H:%M:%S")
    freq = (frequency or "One Time").lower()

    if freq == "daily":
        next_dt = dt + timedelta(days=1)
    elif freq == "weekly":
        next_dt = dt + timedelta(weeks=1)
    elif freq == "monthly":
        next_dt = dt + timedelta(days=30)
    else:
        return current_utc_str

    return next_dt.strftime("%Y-%m-%d %H:%M:%S")


def execute_scheduled_campaign(db: Session, schedule_id: int):
    """Execute a scheduled campaign delivery atomically with duplicate prevention & compliance checks."""
    # 1. Atomic Lock Check
    locked = schedule_repository.lock_schedule_for_processing(db, schedule_id)
    if not locked:
        return {
            "status": "aborted",
            "message": "Schedule is already processing, sent, or cancelled. Execution skipped to prevent duplicate delivery."
        }

    sch = schedule_repository.get_schedule_by_id(db, schedule_id)
    if not sch:
        return {"status": "failed", "message": "Schedule record not found."}

    # 2. Compliance / Approval Verification
    campaign = campaign_repository.get_campaign_by_id(db, sch.campaign_id)
    if not campaign:
        sch.status = "failed"
        sch.error_message = f"Associated Campaign #{sch.campaign_id} was deleted or not found."
        db.commit()
        return {"status": "failed", "message": sch.error_message}

    # Verify campaign status allows delivery
    if campaign.status and campaign.status.lower() in ["draft", "rejected", "needs_review"]:
        sch.status = "blocked"
        sch.error_message = f"Campaign has not been approved for delivery (Current Status: '{campaign.status}')."
        db.commit()
        return {"status": "blocked", "message": sch.error_message}

    # 3. Parse channels
    try:
        channels_list = json.loads(sch.channels)
    except Exception:
        channels_list = ["email", "sms", "push", "web"]

    # 4. Audience Info
    recipient_info = {
        "email": None,
        "phone": None
    }

    # 5. Dispatch Multi-Channel Send via existing Day 1 service
    try:
        send_result = multi_channel_service.send_multi_channel_campaign(
            db=db,
            campaign_id=campaign.id,
            selected_channels=channels_list,
            recipient_info=recipient_info
        )

        overall = send_result.get("overall_status", "failed")
        now_utc = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        sch.last_execution_time = now_utc

        if overall == "success":
            final_status = "sent"
        elif overall == "partial_success":
            final_status = "partially_sent"
        else:
            final_status = "failed"

        # 6. Recurrence Handling
        if sch.frequency and sch.frequency.lower() in ["daily", "weekly", "monthly"]:
            next_utc = calculate_next_execution_time(sch.frequency, sch.next_execution_time or now_utc)
            sch.next_execution_time = next_utc
            sch.status = "scheduled"  # Reset status back to scheduled for next recurring cycle
        else:
            sch.status = final_status

        sch.updated_at = now_utc
        db.commit()
        db.refresh(sch)

        return {
            "status": final_status,
            "overall_status": overall,
            "result": send_result
        }

    except Exception as e:
        now_utc = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        sch.status = "failed"
        sch.error_message = str(e)
        sch.updated_at = now_utc
        db.commit()
        return {"status": "failed", "message": str(e)}


def process_due_schedules():
    """Worker loop that finds due scheduled campaigns and processes them."""
    db = SessionLocal()
    try:
        now_utc = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        due_list = schedule_repository.get_due_schedules(db, now_utc)
        for sch in due_list:
            execute_scheduled_campaign(db, sch.id)
    except Exception as e:
        print(f"[Scheduler Error] Exception in background loop: {e}")
    finally:
        db.close()


_scheduler_thread = None
_stop_event = threading.Event()


def background_scheduler_worker():
    """Daemon thread function running process_due_schedules every 10 seconds."""
    while not _stop_event.is_set():
        try:
            process_due_schedules()
        except Exception as e:
            print(f"[Background Scheduler Worker Error]: {e}")
        time.sleep(10)


def start_background_scheduler():
    """Start the background scheduler thread if not already running."""
    global _scheduler_thread
    if _scheduler_thread is None or not _scheduler_thread.is_alive():
        _stop_event.clear()
        _scheduler_thread = threading.Thread(target=background_scheduler_worker, daemon=True)
        _scheduler_thread.start()
        print("[Scheduler Engine] Automated Background Scheduler Thread Started.")
