from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

# Saved without spaces around it and in small letters, so typing it slightly
# differently later still finds the same account.
Email = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True, to_lower=True, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
    ),
]


class RegisterRequest(BaseModel):
    email: Email
    password: str = Field(min_length=8)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    calorie_goal: float
    protein_goal: float
    carbs_goal: float
    fat_goal: float


class TokenResponse(BaseModel):
    access_token: str
    token_type: str


class GoalUpdateRequest(BaseModel):
    calorie_goal: float = Field(gt=0, le=10000)
    protein_goal: float = Field(gt=0, le=1000)
    carbs_goal: float = Field(gt=0, le=2000)
    fat_goal: float = Field(gt=0, le=500)
