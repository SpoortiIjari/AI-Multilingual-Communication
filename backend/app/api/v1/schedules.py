from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.repositories import campaign_repository, schedule_repository
from app.services import scheduler_service

router = APIRouter(
    prefix="/schedules",
    tags=["Schedules"]
)


class ScheduleCreateRequest(BaseModel):
    campaign_id: int
    scheduled_date: str = Field(..., example="2026-08-20")
    scheduled_time: str = Field(..., example="10:00")
    timezone: str = Field(default="Asia/Kolkata")
    frequency: str = Field(default="One Time")  # One Time, Daily, Weekly, Monthly
    audience_id: Optional[int] = None
    audience_type: str = Field(default="all")  # all, group, location, language
    audience_target: Optional[str] = None
    channels: List[str] = Field(..., min_items=1)
    priority: str = Field(default="Normal")  # Low, Normal, High, Critical


class ScheduleUpdateRequest(BaseModel):
    scheduled_date: Optional[str] = None
    scheduled_time: Optional[str] = None
    timezone: Optional[str] = None
    frequency: Optional[str] = None
    audience_id: Optional[int] = None
    audience_type: Optional[str] = None
    audience_target: Optional[str] = None
    channels: Optional[List[str]] = None
    priority: Optional[str] = None


@router.post("/")
def create_campaign_schedule(
    request: ScheduleCreateRequest,
    db: Session = Depends(get_db)
):
    """Create and register a scheduled campaign execution."""
    # 1. Validation: Campaign exists
    campaign = campaign_repository.get_campaign_by_id(db, request.campaign_id)
    if not campaign:
        raise HTTPException(
            status_code=404,
            detail=f"Campaign with ID {request.campaign_id} not found."
        )

    # 2. Validation: Channels selected
    if not request.channels or len(request.channels) == 0:
        raise HTTPException(
            status_code=400,
            detail="Please select at least one communication channel."
        )

    # 3. Validation: Date & Time required
    if not request.scheduled_date or not request.scheduled_date.strip():
        raise HTTPException(status_code=400, detail="Please select a date.")

    if not request.scheduled_time or not request.scheduled_time.strip():
        raise HTTPException(status_code=400, detail="Please select a time.")

    # 4. Parse Scheduled Time to UTC
    scheduled_utc_str = scheduler_service.parse_datetime_to_utc(
        date_str=request.scheduled_date,
        time_str=request.scheduled_time,
        tz_name=request.timezone
    )

    # 5. Validation: Future date check for One-Time campaigns
    now_utc_str = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
    if (request.frequency or "One Time").lower() == "one time":
        if scheduled_utc_str < now_utc_str:
            raise HTTPException(
                status_code=400,
                detail="Scheduled time must be in the future."
            )

    schedule_data = {
        "campaign_id": campaign.id,
        "campaign_name": campaign.title,
        "scheduled_at_utc": scheduled_utc_str,
        "scheduled_date": request.scheduled_date,
        "scheduled_time": request.scheduled_time,
        "timezone": request.timezone,
        "frequency": request.frequency,
        "audience_id": request.audience_id,
        "audience_type": request.audience_type,
        "audience_target": request.audience_target,
        "channels": request.channels,
        "priority": request.priority
    }

    new_sch = schedule_repository.create_schedule(db, schedule_data, created_by="admin")

    return {
        "message": f"Campaign '{campaign.title}' scheduled successfully for {request.scheduled_date} at {request.scheduled_time} ({request.timezone}).",
        "data": new_sch
    }


@router.get("/")
def get_all_schedules(db: Session = Depends(get_db)):
    """Fetch all campaign schedules."""
    schedules = schedule_repository.get_all_schedules(db)
    return {
        "count": len(schedules),
        "data": schedules
    }


@router.get("/{schedule_id}")
def get_schedule(schedule_id: int, db: Session = Depends(get_db)):
    """Fetch single schedule details."""
    sch = schedule_repository.get_schedule_by_id(db, schedule_id)
    if not sch:
        raise HTTPException(status_code=404, detail="Schedule not found.")
    return sch


@router.put("/{schedule_id}")
def update_schedule(
    schedule_id: int,
    request: ScheduleUpdateRequest,
    db: Session = Depends(get_db)
):
    """Modify scheduled campaign parameters."""
    sch = schedule_repository.get_schedule_by_id(db, schedule_id)
    if not sch:
        raise HTTPException(status_code=404, detail="Schedule not found.")

    if sch.status in ["processing", "sent"]:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot edit schedule with status '{sch.status}'."
        )

    update_data = request.dict(exclude_unset=True)

    if "scheduled_date" in update_data or "scheduled_time" in update_data or "timezone" in update_data:
        date_val = update_data.get("scheduled_date", sch.scheduled_date)
        time_val = update_data.get("scheduled_time", sch.scheduled_time)
        tz_val = update_data.get("timezone", sch.timezone)

        new_utc = scheduler_service.parse_datetime_to_utc(date_val, time_val, tz_val)

        now_utc = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        if (sch.frequency or "One Time").lower() == "one time" and new_utc < now_utc:
            raise HTTPException(status_code=400, detail="Scheduled time must be in the future.")

        update_data["scheduled_at_utc"] = new_utc

    updated = schedule_repository.update_schedule(db, schedule_id, update_data)
    return {
        "message": f"Schedule #{schedule_id} updated successfully.",
        "data": updated
    }


@router.post("/{schedule_id}/cancel")
def cancel_schedule(schedule_id: int, db: Session = Depends(get_db)):
    """Cancel a scheduled campaign."""
    res = schedule_repository.cancel_schedule(db, schedule_id)
    if res is None:
        raise HTTPException(status_code=404, detail="Schedule not found.")
    if res is False:
        raise HTTPException(status_code=400, detail="Cannot cancel a schedule that is already processing or sent.")

    return {
        "message": f"Schedule #{schedule_id} has been cancelled successfully.",
        "data": res
    }


@router.delete("/{schedule_id}")
def delete_schedule(schedule_id: int, db: Session = Depends(get_db)):
    """Delete a schedule record."""
    deleted = schedule_repository.delete_schedule(db, schedule_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Schedule not found.")
    return {"message": f"Schedule #{schedule_id} deleted successfully."}


@router.post("/{schedule_id}/execute")
def trigger_manual_execution(schedule_id: int, db: Session = Depends(get_db)):
    """Immediately execute a scheduled campaign."""
    result = scheduler_service.execute_scheduled_campaign(db, schedule_id)
    return {
        "message": f"Schedule #{schedule_id} manual execution completed.",
        "result": result
    }
