from app.auth.permissions import admin_required
from app.auth.dependencies import get_current_user
from app.auth.jwt import create_access_token
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.schemas.user_schema import UserCreate
from app.auth.security import hash_password

from fastapi import HTTPException
from sqlalchemy import select
from app.schemas.login_schema import UserLogin
from app.auth.security import verify_password
from app.database.base import Base
router = APIRouter()


@router.post("/register", status_code=201)
def register_user(user: UserCreate, db: Session = Depends(get_db)):
    existing_user = db.execute(
        select(User).where(User.email == user.email)
    ).scalar_one_or_none()

    if existing_user:
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    new_user = User(
        full_name=user.full_name.strip(),
        email=user.email,
        password=hash_password(user.password),
        role=user.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {"message": "User registered successfully!"}
@router.post("/login")
def login_user(user: UserLogin, db: Session = Depends(get_db)):

    db_user = db.execute(
        select(User).where(User.email == user.email)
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
def get_profile(current_user=Depends(get_current_user)):
    return {
        "message": "Welcome!",
        "email": current_user["email"],
        "role": current_user["role"]
    }


@router.get("/admin")
def admin_dashboard(current_user=Depends(admin_required)):
    return {
        "message": "Welcome Admin!",
        "user": current_user
    }
