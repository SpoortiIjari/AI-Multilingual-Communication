from fastapi import Depends, HTTPException
from app.auth.dependencies import get_current_user


def admin_required(current_user=Depends(get_current_user)):
    if current_user["role"] != "Admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return current_user


def admin_or_manager_required(current_user=Depends(get_current_user)):
    if current_user["role"] not in ["Admin", "Campaign Manager"]:
        raise HTTPException(
            status_code=403,
            detail="Admin or Campaign Manager access required"
        )

    return current_user


def authenticated_user_required(current_user=Depends(get_current_user)):
    if current_user["role"] not in [
        "Admin",
        "Campaign Manager",
        "Communications Team"
    ]:
        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    return current_user
