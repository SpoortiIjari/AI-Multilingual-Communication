from sqlalchemy.orm import Session
from app.models.template import Template
from app.schemas.template_schema import TemplateCreate


def create_template(db: Session, template: TemplateCreate):
    new_template = Template(
        title=template.title,
        campaign_type=template.campaign_type,
        language=template.language,
        content=template.content
    )

    db.add(new_template)
    db.commit()
    db.refresh(new_template)

    return new_template


def get_all_templates(db: Session):
    return db.query(Template).all()


def get_template_by_id(db: Session, template_id: int):
    return db.query(Template).filter(
        Template.id == template_id
    ).first()


def update_template(db: Session, db_template, template: TemplateCreate):
    db_template.title = template.title
    db_template.campaign_type = template.campaign_type
    db_template.language = template.language
    db_template.content = template.content

    db.commit()
    db.refresh(db_template)

    return db_template


def delete_template(db: Session, db_template):
    db.delete(db_template)
    db.commit()
