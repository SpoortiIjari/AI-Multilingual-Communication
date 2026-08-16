from fastapi import Depends, HTTPException
from app.auth.dependencies import get_current_user


VALID_ROLES = [
    "admin",
    "campaign_manager",
    "communication_officer"
]


def admin_required(current_user=Depends(get_current_user)):
    role = current_user["role"].strip().lower()

    if role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return current_user


def admin_or_manager_required(current_user=Depends(get_current_user)):
    role = current_user["role"].strip().lower()

    if role not in ["admin", "campaign_manager"]:
        raise HTTPException(
            status_code=403,
            detail="Admin or Campaign Manager access required"
        )

    return current_user


def authenticated_user_required(current_user=Depends(get_current_user)):
    role = current_user["role"].strip().lower()

    if role not in VALID_ROLES:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return current_user
