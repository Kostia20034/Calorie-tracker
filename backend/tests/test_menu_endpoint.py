import pytest

DAY = "2026-09-06"
RICE = {
    "name": "Rice",
    "calories": 200,
    "protein": 4,
    "carbs": 45,
    "fat": 1,
    "serving_size_grams": 150,
}
NOTHING = {"calories": 0, "protein": 0, "carbs": 0, "fat": 0}


@pytest.fixture
def rice_id(client, auth_headers):
    response = client.post("/v1/api/foods/manual", json=RICE, headers=auth_headers)
    return response.json()["id"]


def log_food(client, headers, food_id, quantity=1, category="lunch"):
    return client.post(
        "/v1/api/menu/items",
        json={"date": DAY, "food_id": food_id, "quantity": quantity, "category": category},
        headers=headers,
    )


def get_menu(client, headers):
    return client.get("/v1/api/menu", params={"date": DAY}, headers=headers).json()


def test_log_a_food(client, auth_headers, rice_id):
    response = log_food(client, auth_headers, rice_id, quantity=1.5, category="breakfast")

    assert response.status_code == 201
    item = response.json()
    assert item["food_name"] == "Rice"
    assert item["category"] == "breakfast"
    assert item["quantity"] == 1.5
    assert item["calories"] == 300
    assert item["protein"] == 6


def test_unknown_food_cannot_be_logged(client, auth_headers):
    assert log_food(client, auth_headers, food_id=999).status_code == 404


def test_day_without_food_is_empty(client, auth_headers):
    assert get_menu(client, auth_headers) == {"date": DAY, "items": [], "totals": NOTHING}


def test_day_shows_items_and_totals(client, auth_headers, rice_id):
    log_food(client, auth_headers, rice_id, quantity=2)
    log_food(client, auth_headers, rice_id, quantity=1)

    menu = get_menu(client, auth_headers)

    assert [item["quantity"] for item in menu["items"]] == [2, 1]
    assert menu["totals"] == {"calories": 600, "protein": 12, "carbs": 135, "fat": 3}


def test_change_quantity(client, auth_headers, rice_id):
    item = log_food(client, auth_headers, rice_id, quantity=2).json()

    response = client.patch(
        f"/v1/api/menu/items/{item['id']}", json={"quantity": 3}, headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["quantity"] == 3
    assert response.json()["calories"] == 600
    assert response.json()["fat"] == 3


def test_remove_item(client, auth_headers, rice_id):
    item = log_food(client, auth_headers, rice_id).json()

    response = client.delete(f"/v1/api/menu/items/{item['id']}", headers=auth_headers)

    assert response.status_code == 200
    assert get_menu(client, auth_headers)["items"] == []


def test_editing_a_saved_food_does_not_change_logged_meals(client, auth_headers, rice_id):
    item = log_food(client, auth_headers, rice_id, quantity=2).json()

    client.put(
        f"/v1/api/foods/{rice_id}", json={**RICE, "calories": 999}, headers=auth_headers
    )
    response = client.patch(
        f"/v1/api/menu/items/{item['id']}", json={"quantity": 1}, headers=auth_headers
    )

    assert response.json()["calories"] == 200


def test_deleting_a_saved_food_keeps_logged_meals(client, auth_headers, rice_id):
    item = log_food(client, auth_headers, rice_id).json()

    deleted = client.delete(f"/v1/api/foods/{rice_id}", headers=auth_headers)
    changed = client.patch(
        f"/v1/api/menu/items/{item['id']}", json={"quantity": 2}, headers=auth_headers
    )

    assert deleted.status_code == 200
    assert changed.json()["food_name"] == "Rice"
    assert changed.json()["calories"] == 400


def test_other_users_cannot_use_my_foods_or_meals(
    client, auth_headers, other_user_headers, rice_id
):
    item = log_food(client, auth_headers, rice_id).json()
    url = f"/v1/api/menu/items/{item['id']}"

    assert log_food(client, other_user_headers, rice_id).status_code == 404
    assert client.patch(url, json={"quantity": 9}, headers=other_user_headers).status_code == 404
    assert client.delete(url, headers=other_user_headers).status_code == 404
    assert get_menu(client, other_user_headers)["items"] == []
    assert get_menu(client, auth_headers)["items"] == [item]


def test_insights_cover_seven_days_and_average_logged_days(client, auth_headers, rice_id):
    log_food(client, auth_headers, rice_id, quantity=2)

    response = client.get(
        "/v1/api/insights", params={"end_date": DAY}, headers=auth_headers
    )

    assert response.status_code == 200
    insights = response.json()
    assert insights["start_date"] == "2026-08-31"
    assert insights["end_date"] == DAY
    assert insights["logged_days"] == 1
    assert insights["average_calories"] == 400
    assert insights["average_protein"] == 8
    assert len(insights["days"]) == 7
    assert insights["days"][0]["calories"] == 0
    assert insights["days"][-1]["calories"] == 400


def test_insights_for_an_empty_week(client, auth_headers):
    response = client.get(
        "/v1/api/insights", params={"end_date": DAY}, headers=auth_headers
    )

    assert response.json()["logged_days"] == 0
    assert response.json()["average_calories"] == 0
