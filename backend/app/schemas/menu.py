from datetime import date

from pydantic import BaseModel, ConfigDict, Field

from app.models.meal import MealCategory


class MenuItemCreate(BaseModel):
    date: date
    food_id: int
    quantity: float = Field(gt=0)
    category: MealCategory


class MenuItemUpdate(BaseModel):
    quantity: float = Field(gt=0)


class MenuItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category: MealCategory
    quantity: float
    food_name: str
    calories: float
    protein: float
    carbs: float
    fat: float


class MenuTotals(BaseModel):
    calories: float
    protein: float
    carbs: float
    fat: float


class MenuResponse(BaseModel):
    date: date
    items: list[MenuItemResponse]
    totals: MenuTotals
