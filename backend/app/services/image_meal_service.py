from datetime import date, datetime

from sqlalchemy.orm import Session

from app.ai.food_image_ai import analyze_food_image
from app.models.meal import Food, MealCategory, MealImage, MealItem
from app.services.menu_service import (
    get_daily_menu,
    get_meal_category,
    get_or_create_meal,
)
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
    category: MealCategory | None = None,
) -> dict:
    # Ask the AI first, so a photo that cannot be used is never stored in S3.
    analysis = analyze_food_image(image_bytes, content_type)
    if not analysis.items:
        raise NoFoodFoundError("No food found in this photo. Try another one.")

    image_key = saveFile(image_bytes, file_name, content_type)

    meal = get_or_create_meal(db, user_id, meal_date)
    db.add(MealImage(meal_id=meal.id, s3_key=image_key))
    category = category or get_meal_category(datetime.now().time())

    for detected in analysis.items:
        # The AI gives values for the whole portion. Food keeps them for one piece.
        food = Food(
            name=detected.name,
            calories=detected.estimated_calories / detected.quantity,
            protein=detected.protein_g / detected.quantity,
            carbs=detected.carbs_g / detected.quantity,
            fat=detected.fat_g / detected.quantity,
            serving_size_grams=1,
        )
        db.add(
            MealItem(
                meal_id=meal.id,
                food=food,
                category=category,
                quantity=detected.quantity,
                food_name=detected.name,
                calories=detected.estimated_calories,
                protein=detected.protein_g,
                carbs=detected.carbs_g,
                fat=detected.fat_g,
            )
        )

    db.commit()
    return {**get_daily_menu(db, user_id, meal_date), "image_key": image_key}
