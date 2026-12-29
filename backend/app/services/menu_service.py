from datetime import date

from sqlalchemy.orm import Session

from app.models.meal import MealCategory, MealItem
from app.services.food_service import get_food


def add_up(items: list[MealItem]) -> dict:
    return {
        "calories": sum(item.calories for item in items),
        "protein": sum(item.protein for item in items),
        "carbs": sum(item.carbs for item in items),
        "fat": sum(item.fat for item in items),
    }


def get_daily_menu(db: Session, user_id: int, meal_date: date) -> dict:
    items = (
        db.query(MealItem)
        .filter(MealItem.user_id == user_id, MealItem.meal_date == meal_date)
        .order_by(MealItem.id)
        .all()
    )
    return {"date": meal_date, "items": items, "totals": add_up(items)}


def add_food_to_menu(
    db: Session,
    user_id: int,
    meal_date: date,
    food_id: int,
    quantity: float,
    category: MealCategory,
) -> MealItem | None:
    food = get_food(db, user_id, food_id)
    if not food:
        return None

    item = MealItem(
        user_id=user_id,
        meal_date=meal_date,
        category=category,
        quantity=quantity,
        food_name=food.name,
        calories=food.calories * quantity,
        protein=food.protein * quantity,
        carbs=food.carbs * quantity,
        fat=food.fat * quantity,
    )
    db.add(item)
    db.commit()
    return item


def get_menu_item(db: Session, user_id: int, item_id: int) -> MealItem | None:
    """Find a meal item by id, but only if it belongs to this user."""
    return (
        db.query(MealItem)
        .filter(MealItem.id == item_id, MealItem.user_id == user_id)
        .first()
    )


def update_menu_item(
    db: Session, user_id: int, item_id: int, quantity: float
) -> MealItem | None:
    item = get_menu_item(db, user_id, item_id)
    if not item:
        return None

    change = quantity / item.quantity
    item.quantity = quantity
    item.calories *= change
    item.protein *= change
    item.carbs *= change
    item.fat *= change
    db.commit()
    return item


def delete_menu_item(db: Session, user_id: int, item_id: int) -> bool:
    item = get_menu_item(db, user_id, item_id)
    if not item:
        return False
    db.delete(item)
    db.commit()
    return True
