from datetime import date

from sqlalchemy.orm import Session

from app.ai.food_image_ai import analyze_food_image
from app.models.meal import MealCategory, MealItem
from app.services.menu_service import get_daily_menu
from app.storage.s3 import saveFile


class NoFoodFoundError(Exception):
    """The AI answered, but it did not see any food in the photo."""


def add_image_meal_to_menu(
    db: Session,
    user_id: int,
    meal_date: date,
    image_bytes: bytes,
    file_name: str,
    content_type: str,
    category: MealCategory,
) -> dict:
    # Ask the AI first, so a photo that cannot be used is never stored in S3.
    analysis = analyze_food_image(image_bytes, content_type)
    if not analysis.items:
        raise NoFoodFoundError("No food found in this photo. Try another one.")

    photo_key = saveFile(image_bytes, file_name, content_type)

    for detected in analysis.items:
        db.add(
            MealItem(
                user_id=user_id,
                meal_date=meal_date,
                category=category,
                quantity=detected.quantity,
                food_name=detected.name,
                calories=detected.estimated_calories,
                protein=detected.protein_g,
                carbs=detected.carbs_g,
                fat=detected.fat_g,
                photo_key=photo_key,
            )
        )
    db.commit()
    return get_daily_menu(db, user_id, meal_date)
