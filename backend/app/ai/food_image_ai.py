import base64

from pydantic import ValidationError

from app.ai.client import ask_ai
from app.schemas.image_meal import DetectedFoodResponse

PROMPT = """Analyze this food photo. For each distinct food item visible, provide:
- name: the food item's name
- quantity: numeric count of items or numeric number of portions; use 1 for a shared dish portion
- portion_description: short description such as "3 medium bananas" or "1 plate of rice"
- estimated_calories: approximate calories for the visible amount
- protein_g, carbs_g, fat_g: approximate macros in grams for the visible amount

If there is no food in the photo, return an empty items list.
Return ONLY valid JSON in this exact format:
{
  "items": [
    {
      "name": "string",
      "quantity": number,
      "portion_description": "string",
      "estimated_calories": number,
      "protein_g": number,
      "carbs_g": number,
      "fat_g": number
    }
  ],
  "total_calories": number
}"""


def analyze_food_image(image_bytes: bytes, content_type: str) -> DetectedFoodResponse:
    """Ask the AI which foods are in the photo."""
    photo = base64.b64encode(image_bytes).decode()
    answer = ask_ai(
        [
            {"type": "text", "text": PROMPT},
            {"type": "image_url", "image_url": {"url": f"data:{content_type};base64,{photo}"}},
        ]
    )
    try:
        return DetectedFoodResponse.model_validate(answer)
    except ValidationError as error:
        raise ValueError("The AI could not read this photo. Try another one.") from error
