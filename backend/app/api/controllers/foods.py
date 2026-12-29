from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.food import FoodDescriptionRequest, FoodResponse, FoodValues
from app.services import food_service

router = APIRouter(prefix="/foods", tags=["foods"])


@router.get("/search", response_model=list[FoodResponse])
def search_foods(
    name: str = "",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return food_service.search_foods(db, current_user.id, name)


@router.post("/from-description", response_model=FoodResponse, status_code=201)
def add_food_from_description(
    payload: FoodDescriptionRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return food_service.create_food_from_description(
            db, current_user.id, payload.description
        )
    except ValueError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


@router.post("/manual", response_model=FoodResponse, status_code=201)
def add_food_manual(
    payload: FoodValues,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return food_service.create_food(db, current_user.id, payload.model_dump())


@router.put("/{food_id}", response_model=FoodResponse)
def update_food(
    food_id: int,
    payload: FoodValues,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    food = food_service.update_food(db, current_user.id, food_id, payload.model_dump())
    if not food:
        raise HTTPException(status_code=404, detail="Food not found")
    return food


@router.delete("/{food_id}")
def delete_food(
    food_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not food_service.delete_food(db, current_user.id, food_id):
        raise HTTPException(status_code=404, detail="Food not found")
    return {"message": "Food deleted successfully", "id": food_id}
