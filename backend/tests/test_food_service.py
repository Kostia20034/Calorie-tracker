from unittest.mock import MagicMock

from app.models.user import User
from app.services.food_service import create_food_from_description


def test_create_food_from_description_saves_to_db(db_session, monkeypatch):
    user = User(email="test@example.com", password="not-used-here")
    db_session.add(user)
    db_session.commit()
    mock_ai_call = MagicMock(
        return_value={
            "name": "Banana",
            "calories": 105,
            "protein": 1.3,
            "carbs": 27,
            "fat": 0.4,
            "serving_size_grams": 118,
        }
    )
    monkeypatch.setattr("app.services.food_service.get_nutrition_from_ai", mock_ai_call)

    food = create_food_from_description(db_session, user.id, "one medium banana")

    assert food.id is not None  # it was really saved
    assert food.user_id == user.id
    assert food.name == "Banana"
    assert food.calories == 105
    mock_ai_call.assert_called_once_with("one medium banana")
