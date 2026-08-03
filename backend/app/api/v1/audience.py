from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.services import audience_service

from app.database.session import get_db
from app.schemas.audience_schema import AudienceCreate

router = APIRouter(prefix="/audience", tags=["Audience"])


@router.post("/")
def create_audience(
    audience: AudienceCreate,
    db: Session = Depends(get_db)
):
    return audience_service.create_audience(
        db,
        audience
    )


@router.get("/")
def get_all_audience(db: Session = Depends(get_db)):
    return audience_service.get_all_audience(db)


@router.get("/{audience_id}")
def get_audience_by_id(
    audience_id: int,
    db: Session = Depends(get_db)
):
    return audience_service.get_audience_by_id(
        db,
        audience_id
    )


@router.put("/{audience_id}")
def update_audience(
    audience_id: int,
    audience: AudienceCreate,
    db: Session = Depends(get_db)
):
    return audience_service.update_audience(
        db,
        audience_id,
        audience
    )


@router.delete("/{audience_id}")
def delete_audience(
    audience_id: int,
    db: Session = Depends(get_db)
):
    return audience_service.delete_audience(
        db,
        audience_id
    )
