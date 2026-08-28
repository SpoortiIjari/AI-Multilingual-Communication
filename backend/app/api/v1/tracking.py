from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.services import tracking_service

router = APIRouter(
    prefix="/tracking",
    tags=["Delivery Tracking & Engagement"]
)


@router.get("/metrics")
def get_metrics(
    campaign_id: Optional[int] = Query(None, description="Optional Campaign ID filter"),
    db: Session = Depends(get_db)
):
    """Retrieve aggregated delivery status metrics (Delivered, Failed, Pending, Retrying) and Engagement Metrics (Open Rate, CTR, Responses, Participation)."""
    return tracking_service.get_tracking_dashboard_data(db, campaign_id)


@router.get("/logs")
def get_logs(
    campaign_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None, description="Status filter: Delivered, Failed, Pending, Retrying, or All"),
    channel: Optional[str] = Query(None, description="Channel filter: email, sms, whatsapp, push, web, or All"),
    search: Optional[str] = Query(None, description="Search recipient or error message"),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """Retrieve detailed delivery and audit logs."""
    return tracking_service.get_audit_logs(
        db=db,
        campaign_id=campaign_id,
        status=status,
        channel=channel,
        search=search,
        limit=limit,
        offset=offset
    )


@router.post("/retry/{log_id}")
def retry_single_log(
    log_id: int,
    db: Session = Depends(get_db)
):
    """Trigger manual retry for a specific failed delivery log."""
    res = tracking_service.process_log_retry(db, log_id)
    if res.get("status") == "error":
        raise HTTPException(status_code=404, detail=res["message"])
    return res


@router.post("/retry-all-failed")
def retry_all_failed(
    campaign_id: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    """Batch retry all failed delivery logs."""
    return tracking_service.process_batch_retry(db, campaign_id)


@router.post("/simulate-event")
def simulate_event(
    log_id: int = Query(..., description="ID of delivery log"),
    event_type: str = Query(..., description="Type of event: open, click, response, participate"),
    db: Session = Depends(get_db)
):
    """Simulate an engagement event on a delivery log for testing/demo."""
    res = tracking_service.process_engagement_event(db, log_id, event_type)
    if res.get("status") == "error":
        raise HTTPException(status_code=404, detail=res["message"])
    return res
