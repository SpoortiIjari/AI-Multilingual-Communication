from pydantic import BaseModel, EmailStr, field_validator


VALID_ROLES = ["admin", "campaign_manager", "communication_officer"]


class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: str

    @field_validator("role")
    @classmethod
    def validate_role(cls, v):
        if v not in VALID_ROLES:
            raise ValueError(
                f"Invalid role '{v}'. Must be one of: {', '.join(VALID_ROLES)}"
            )
        return v
