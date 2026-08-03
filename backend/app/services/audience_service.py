from fastapi import HTTPException

from app.repositories import audience_repository


def create_audience(db, audience):
    return audience_repository.create_audience(db, audience)


def get_all_audience(db):
    return audience_repository.get_all_audience(db)


def get_audience_by_id(db, audience_id):
    audience = audience_repository.get_audience_by_id(
        db,
        audience_id
    )

    if not audience:
        raise HTTPException(
            status_code=404,
            detail="Audience not found"
        )

    return audience


def update_audience(db, audience_id, audience):
    db_audience = audience_repository.get_audience_by_id(
        db,
        audience_id
    )

    if not db_audience:
        raise HTTPException(
            status_code=404,
            detail="Audience not found"
        )

    return audience_repository.update_audience(
        db,
        db_audience,
        audience
    )


def delete_audience(db, audience_id):
    db_audience = audience_repository.get_audience_by_id(
        db,
        audience_id
    )

    if not db_audience:
        raise HTTPException(
            status_code=404,
            detail="Audience not found"
        )

    audience_repository.delete_audience(
        db,
        db_audience
    )

    return {
        "message": "Audience deleted successfully!"
    }
