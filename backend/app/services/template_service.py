from fastapi import HTTPException
from app.repositories import template_repository


def create_template(db, template):
    return template_repository.create_template(db, template)


def get_all_templates(db):
    templates = template_repository.get_all_templates(db)

    return {
        "count": len(templates),
        "data": templates
    }


def get_template_by_id(db, template_id):
    template = template_repository.get_template_by_id(db, template_id)

    if not template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )

    return template


def update_template(db, template_id, template):
    db_template = template_repository.get_template_by_id(db, template_id)

    if not db_template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )

    return template_repository.update_template(
        db,
        db_template,
        template
    )


def delete_template(db, template_id):
    db_template = template_repository.get_template_by_id(db, template_id)

    if not db_template:
        raise HTTPException(
            status_code=404,
            detail="Template not found"
        )

    template_repository.delete_template(
        db,
        db_template
    )

    return {
        "message": "Template deleted successfully!"
    }
