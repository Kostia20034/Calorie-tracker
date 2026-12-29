import pytest

APPLE = {
    "name": "Apple",
    "calories": 95,
    "protein": 0.5,
    "carbs": 25,
    "fat": 0.3,
    "serving_size_grams": 182,
}


def save_food(client, headers, **changes):
    return client.post("/v1/api/foods/manual", json={**APPLE, **changes}, headers=headers)


def search(client, headers, name=""):
    response = client.get("/v1/api/foods/search", params={"name": name}, headers=headers)
    assert response.status_code == 200
    return [food["name"] for food in response.json()]


def test_add_food_by_hand(client, auth_headers):
    response = save_food(client, auth_headers)

    assert response.status_code == 201
    assert response.json() == {"id": response.json()["id"], **APPLE}


def test_add_food_from_description(client, auth_headers, monkeypatch):
    monkeypatch.setattr(
        "app.services.food_service.get_nutrition_from_ai", lambda description: APPLE
    )

    response = client.post(
        "/v1/api/foods/from-description",
        json={"description": "one apple"},
        headers=auth_headers,
    )

    assert response.status_code == 201
    assert response.json()["name"] == "Apple"


@pytest.mark.parametrize(
    "bad_value", [{"name": "  "}, {"calories": -50}, {"serving_size_grams": 0}]
)
def test_food_with_impossible_values_is_refused(client, auth_headers, bad_value):
    assert save_food(client, auth_headers, **bad_value).status_code == 422


def test_search_finds_part_of_a_name(client, auth_headers):
    save_food(client, auth_headers, name="Orange")
    save_food(client, auth_headers, name="Rice")

    assert search(client, auth_headers, "oran") == ["Orange"]


def test_empty_search_lists_newest_foods_first(client, auth_headers):
    save_food(client, auth_headers, name="Orange")
    save_food(client, auth_headers, name="Rice")

    assert search(client, auth_headers) == ["Rice", "Orange"]


def test_update_food(client, auth_headers):
    food_id = save_food(client, auth_headers).json()["id"]

    response = client.put(
        f"/v1/api/foods/{food_id}", json={**APPLE, "calories": 120}, headers=auth_headers
    )

    assert response.status_code == 200
    assert response.json()["id"] == food_id
    assert response.json()["calories"] == 120


def test_delete_food(client, auth_headers):
    food_id = save_food(client, auth_headers).json()["id"]

    response = client.delete(f"/v1/api/foods/{food_id}", headers=auth_headers)

    assert response.status_code == 200
    assert search(client, auth_headers) == []


def test_other_users_cannot_see_or_change_my_foods(
    client, auth_headers, other_user_headers
):
    food_id = save_food(client, auth_headers).json()["id"]
    url = f"/v1/api/foods/{food_id}"

    assert search(client, other_user_headers) == []
    assert client.put(url, json=APPLE, headers=other_user_headers).status_code == 404
    assert client.delete(url, headers=other_user_headers).status_code == 404
    assert search(client, auth_headers) == ["Apple"]


def test_foods_require_signing_in(client):
    assert client.get("/v1/api/foods/search").status_code == 401
