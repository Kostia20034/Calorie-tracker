from sqlalchemy.orm import Session

from app.ai.nutrition_ai import get_nutrition_from_ai
from app.models.meal import Food


def create_food(db: Session, user_id: int, values: dict) -> Food:
    food = Food(user_id=user_id, **values)
    db.add(food)
    db.commit()
    return food


def create_food_from_description(db: Session, user_id: int, description: str) -> Food:
    return create_food(db, user_id, get_nutrition_from_ai(description))


def search_foods(db: Session, user_id: int, name: str) -> list[Food]:
    """The user's newest foods with this text in the name. Empty text finds all."""
    return (
        db.query(Food)
        .filter(Food.user_id == user_id, Food.name.ilike(f"%{name}%"))
        .order_by(Food.id.desc())
        .limit(20)
        .all()
    )


def get_food(db: Session, user_id: int, food_id: int) -> Food | None:
    """Find a food by id, but only if it belongs to this user."""
    return db.query(Food).filter(Food.id == food_id, Food.user_id == user_id).first()


def update_food(db: Session, user_id: int, food_id: int, values: dict) -> Food | None:
    food = get_food(db, user_id, food_id)
    if not food:
        return None
    for field, value in values.items():
        setattr(food, field, value)
    db.commit()
    return food


def delete_food(db: Session, user_id: int, food_id: int) -> bool:
    food = get_food(db, user_id, food_id)
    if not food:
        return False
    db.delete(food)
    db.commit()
    return True
