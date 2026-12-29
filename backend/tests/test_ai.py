import base64
import json
from unittest.mock import MagicMock

import pytest
import requests

from app.ai.client import MODELS
from app.ai.food_image_ai import analyze_food_image
from app.ai.nutrition_ai import get_nutrition_from_ai

CHICKEN = {
    "name": "Grilled chicken breast",
    "calories": 330,
    "protein": 62,
    "carbs": 0,
    "fat": 7.2,
    "serving_size_grams": 200,
}


def ai_reply(text):
    """A fake answer in the format both providers use."""
    response = MagicMock()
    response.json.return_value = {"choices": [{"message": {"content": text}}]}
    return response


@pytest.fixture
def post(monkeypatch):
    """Replace the network call, with a key set for both models."""
    fake_settings = MagicMock(gemini_api_key="gemini-key", nvidia_api_key="nvidia-key")
    monkeypatch.setattr("app.ai.client.settings", fake_settings)
    mock_post = MagicMock()
    monkeypatch.setattr("app.ai.client.requests.post", mock_post)
    return mock_post


def test_description_becomes_nutrition(post):
    post.return_value = ai_reply(f"```json\n{json.dumps(CHICKEN)}\n```")

    assert get_nutrition_from_ai("200g grilled chicken breast") == CHICKEN

    assert post.call_count == 1
    call = post.call_args
    assert call.args[0] == MODELS[0]["url"]
    assert call.kwargs["headers"]["Authorization"] == "Bearer gemini-key"
    assert "200g grilled chicken breast" in call.kwargs["json"]["messages"][0]["content"]


@pytest.mark.parametrize("first_result", [requests.Timeout(), ai_reply("sorry, no idea")])
def test_second_model_is_used_when_the_first_fails(post, first_result):
    post.side_effect = [first_result, ai_reply(json.dumps(CHICKEN))]

    assert get_nutrition_from_ai("200g grilled chicken breast") == CHICKEN

    assert [call.args[0] for call in post.call_args_list] == [m["url"] for m in MODELS]
    assert post.call_args.kwargs["headers"]["Authorization"] == "Bearer nvidia-key"


def test_both_models_get_a_second_try(post):
    busy = requests.HTTPError()
    post.side_effect = [busy, busy, ai_reply(json.dumps(CHICKEN))]

    assert get_nutrition_from_ai("200g grilled chicken breast") == CHICKEN

    assert post.call_args.args[0] == MODELS[0]["url"]


def test_clear_message_when_both_models_fail(post):
    post.side_effect = requests.ConnectionError()

    with pytest.raises(ValueError, match="AI is busy"):
        get_nutrition_from_ai("rice")


def test_clear_message_without_any_key(monkeypatch):
    monkeypatch.setattr(
        "app.ai.client.settings", MagicMock(gemini_api_key="", nvidia_api_key="")
    )

    with pytest.raises(ValueError, match="AI is not configured"):
        get_nutrition_from_ai("rice")


def test_incomplete_answer_is_rejected(post):
    post.return_value = ai_reply('{"name": "Rice"}')

    with pytest.raises(ValueError, match="incomplete"):
        get_nutrition_from_ai("rice")


def test_photo_is_sent_to_the_ai(post):
    post.return_value = ai_reply('{"items": [], "total_calories": 0}')

    assert analyze_food_image(b"photo", "image/png").items == []

    text, photo = post.call_args.kwargs["json"]["messages"][0]["content"]
    assert text["type"] == "text"
    encoded = base64.b64encode(b"photo").decode()
    assert photo["image_url"]["url"] == f"data:image/png;base64,{encoded}"
