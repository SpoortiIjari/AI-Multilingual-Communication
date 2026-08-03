from app.repositories import feedback_repository


def create_feedback(db, feedback):
    return feedback_repository.create_feedback(
        db,
        feedback
    )


def get_all_feedback(db):
    feedback = feedback_repository.get_all_feedback(db)

    return {
        "count": len(feedback),
        "data": feedback
    }
