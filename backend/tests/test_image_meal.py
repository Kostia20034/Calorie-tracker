import pytest

from app.models.meal import MealItem
from app.schemas.image_meal import DetectedFoodResponse

DAY = "2026-09-07"
BANANAS = {
    "name": "Banana",
    "quantity": 3,
    "portion_description": "3 medium bananas",
    "estimated_calories": 315,
    "protein_g": 3.9,
    "carbs_g": 81,
    "fat_g": 1.2,
}


@pytest.fixture
def uploads(monkeypatch):
    """Replace S3 with a list, so a test can see what was stored."""
    stored = []

    def fake_save(image_bytes, file_name, content_type):
        stored.append(file_name)
        return "meal-image-key"

    monkeypatch.setattr("app.services.image_meal_service.saveFile", fake_save)
    return stored


def ai_answers(monkeypatch, items):
    monkeypatch.setattr(
        "app.services.image_meal_service.analyze_food_image",
        lambda image_bytes, content_type: DetectedFoodResponse(
            items=items, total_calories=0
        ),
    )


def send_photo(client, auth_headers):
    return client.post(
        "/v1/api/menu/from-image",
        headers=auth_headers,
        params={"date": DAY, "category": "lunch"},
        files={"image": ("meal.jpg", b"fake-image", "image/jpeg")},
    )


def test_photo_adds_the_detected_food(
    client, auth_headers, db_session, monkeypatch, uploads
):
    ai_answers(monkeypatch, [BANANAS])

    response = send_photo(client, auth_headers)

    assert response.status_code == 201
    body = response.json()
    assert body["items"][0]["food_name"] == "Banana"
    assert body["items"][0]["quantity"] == 3
    assert body["items"][0]["calories"] == 315
    assert db_session.query(MealItem).one().photo_key == "meal-image-key"
    assert uploads == ["meal.jpg"]


def test_photo_keeps_meals_logged_earlier_that_day(
    client, auth_headers, monkeypatch, uploads
):
    food = client.post(
        "/v1/api/foods/manual",
        headers=auth_headers,
        json={
            "name": "Oats",
            "calories": 150,
            "protein": 5,
            "carbs": 27,
            "fat": 3,
            "serving_size_grams": 40,
        },
    ).json()
    client.post(
        "/v1/api/menu/items",
        headers=auth_headers,
        json={"date": DAY, "food_id": food["id"], "quantity": 1, "category": "breakfast"},
    )
    ai_answers(monkeypatch, [BANANAS])

    body = send_photo(client, auth_headers).json()

    assert [item["food_name"] for item in body["items"]] == ["Oats", "Banana"]
    assert body["totals"]["calories"] == 465


def test_photo_without_food_is_not_stored(client, auth_headers, monkeypatch, uploads):
    ai_answers(monkeypatch, [])

    response = send_photo(client, auth_headers)

    assert response.status_code == 422
    assert "No food found" in response.json()["detail"]
    assert uploads == []


def test_photo_is_not_stored_when_the_ai_fails(
    client, auth_headers, monkeypatch, uploads
):
    def broken_ai(image_bytes, content_type):
        raise ValueError("AI is busy")

    monkeypatch.setattr(
        "app.services.image_meal_service.analyze_food_image", broken_ai
    )

    response = send_photo(client, auth_headers)

    assert response.status_code == 502
    assert response.json()["detail"] == "AI is busy"
    assert uploads == []


def test_photo_upload_rejects_other_files(client, auth_headers):
    response = client.post(
        "/v1/api/menu/from-image",
        headers=auth_headers,
        params={"date": DAY, "category": "lunch"},
        files={"image": ("notes.txt", b"not-an-image", "text/plain")},
    )

    assert response.status_code == 415
