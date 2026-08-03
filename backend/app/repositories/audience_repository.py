from sqlalchemy.orm import Session

from app.models.audience import Audience
from app.schemas.audience_schema import AudienceCreate


def create_audience(db: Session, audience: AudienceCreate):
    new_audience = Audience(
        full_name=audience.full_name,
        phone=audience.phone,
        email=audience.email,
        district=audience.district,
        language=audience.language,
        category=audience.category
    )

    db.add(new_audience)
    db.commit()
    db.refresh(new_audience)

    return new_audience


def get_all_audience(db: Session):
    return db.query(Audience).all()


def get_audience_by_id(db: Session, audience_id: int):
    return db.query(Audience).filter(
        Audience.id == audience_id
    ).first()


def update_audience(db: Session, db_audience, audience: AudienceCreate):
    db_audience.full_name = audience.full_name
    db_audience.phone = audience.phone
    db_audience.email = audience.email
    db_audience.district = audience.district
    db_audience.language = audience.language
    db_audience.category = audience.category

    db.commit()
    db.refresh(db_audience)

    return db_audience


def delete_audience(db: Session, db_audience):
    db.delete(db_audience)
    db.commit()
