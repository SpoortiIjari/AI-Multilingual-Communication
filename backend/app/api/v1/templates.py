from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.template_schema import TemplateCreate
from app.services import template_service

router = APIRouter(
    prefix="/templates",
    tags=["Templates"]
)


@router.post("/")
def create_template(
    template: TemplateCreate,
    db: Session = Depends(get_db)
):
    return template_service.create_template(
        db,
        template
    )


@router.get("/")
def get_templates(
    db: Session = Depends(get_db)
):
    return template_service.get_all_templates(db)


@router.get("/{template_id}")
def get_template(
    template_id: int,
    db: Session = Depends(get_db)
):
    return template_service.get_template_by_id(
        db,
        template_id
    )


@router.put("/{template_id}")
def update_template(
    template_id: int,
    template: TemplateCreate,
    db: Session = Depends(get_db)
):
    return template_service.update_template(
        db,
        template_id,
        template
    )


@router.delete("/{template_id}")
def delete_template(
    template_id: int,
    db: Session = Depends(get_db)
):
    return template_service.delete_template(
        db,
        template_id
    )
