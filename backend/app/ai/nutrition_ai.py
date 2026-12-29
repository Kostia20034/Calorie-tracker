from pydantic import ValidationError

from app.ai.client import ask_ai
from app.schemas.food import FoodManualEntryRequest

PROMPT = (
    "Extract nutritional information from the user's food description. "
    "Return ONLY JSON with: name (text), and the numbers calories, protein, carbs, fat, "
    "serving_size_grams. The numbers are totals for the described amount.\n\n"
    "Food description: "
)


def get_nutrition_from_ai(food_description: str) -> dict:
    """Turn a text like "200 g rice" into name, calories, protein, carbs, fat and serving size."""
    answer = ask_ai(PROMPT + food_description)
    try:
        return FoodManualEntryRequest.model_validate(answer).model_dump()
    except ValidationError as error:
        raise ValueError("The AI returned incomplete nutrition data. Try again.") from error
