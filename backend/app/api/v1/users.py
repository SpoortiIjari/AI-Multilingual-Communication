from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select, func

from app.database.session import get_db
from app.models.user import User
from app.schemas.user_schema import UserCreate
from app.schemas.login_schema import UserLogin
from app.auth.security import hash_password, verify_password
from app.auth.jwt import create_access_token
from app.auth.dependencies import get_current_user
from app.auth.permissions import admin_required

router = APIRouter(
    tags=["User Management"]
)


@router.get("/users", status_code=200)
@router.get("/users/", status_code=200)
def get_all_users(db: Session = Depends(get_db)):
    """Fetch all actual registered user accounts from the users database table."""
    users = db.query(User).order_by(User.id.desc()).all()
    return [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role
        }
        for u in users
    ]


@router.post("/register", status_code=201)
@router.post("/users/register", status_code=201)
@router.post("/users/", status_code=201)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    """Register or create a new user account in database."""
    clean_email = user.email.strip().lower() if user.email else ""

    existing_user = db.execute(
        select(User).where(func.lower(User.email) == clean_email)
    ).scalar_one_or_none()

    if existing_user:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    new_user = User(
        full_name=user.full_name.strip(),
        email=clean_email,
        password=hash_password(user.password),
        role=user.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully!",
        "data": {
            "id": new_user.id,
            "full_name": new_user.full_name,
            "email": new_user.email,
            "role": new_user.role
        }
    }


@router.post("/login")
@router.post("/users/login")
def login_user(user: UserLogin, db: Session = Depends(get_db)):
    """Authenticate user credentials against backend database."""
    clean_email = user.email.strip().lower() if user.email else ""

    db_user = db.execute(
        select(User).where(func.lower(User.email) == clean_email)
    ).scalar_one_or_none()

    if not db_user:
        raise HTTPException(status_code=404, detail="User not found")

    if not verify_password(user.password, db_user.password):
        raise HTTPException(status_code=401, detail="Invalid password")

    access_token = create_access_token(
        data={"sub": db_user.email}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/profile")
@router.get("/users/profile")
def get_profile(current_user=Depends(get_current_user)):
    """Retrieve profile of authenticated user."""
    return {
        "message": "Welcome!",
        "email": current_user["email"],
        "role": current_user["role"]
    }


@router.put("/users/{user_id}", status_code=200)
def update_user_account(user_id: int, user: UserCreate, db: Session = Depends(get_db)):
    """Update registered user account role or full name."""
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User account not found")

    if user.full_name:
        u.full_name = user.full_name.strip()
    if user.role:
        u.role = user.role
    if user.password:
        u.password = hash_password(user.password)

    db.commit()
    db.refresh(u)

    return {
        "message": "User updated successfully",
        "data": {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role
        }
    }


@router.delete("/users/{user_id}", status_code=200)
def delete_user_account(user_id: int, db: Session = Depends(get_db)):
    """Delete registered user account from database."""
    u = db.query(User).filter(User.id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User account not found")

    db.delete(u)
    db.commit()
    return {"message": f"User account #{user_id} deleted successfully"}


@router.get("/admin")
@router.get("/users/admin")
def admin_dashboard(current_user=Depends(admin_required)):
    return {
        "message": "Welcome Admin!",
        "user": current_user
    }
