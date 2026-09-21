# tests/test_nutrition_ai.py
import json
from unittest.mock import MagicMock

import pytest
import requests

from app.ai.nutrition_ai import get_nutrition_from_ai


def _fake_settings(api_key="test-key"):
    return MagicMock(gemini_api_key=api_key, gemini_model="gemini-test-model")


def _gemini_response(text):
    """Build a fake requests.Response shaped like Gemini's generateContent reply."""
    response = MagicMock()
    response.raise_for_status = MagicMock()
    response.json.return_value = {"candidates": [{"content": {"parts": [{"text": text}]}}]}
    return response


def test_get_nutrition_from_ai_parses_model_response(monkeypatch):
    fake_nutrition = {
        "name": "Grilled chicken breast",
        "calories": 330,
        "protein": 62,
        "carbs": 0,
        "fat": 7.2,
        "serving_size_grams": 200,
    }
    fenced_content = f"```json\n{json.dumps(fake_nutrition, indent=2)}\n```"

    monkeypatch.setattr("app.ai.nutrition_ai.settings", _fake_settings())
    mock_post = MagicMock(return_value=_gemini_response(fenced_content))
    monkeypatch.setattr("app.ai.nutrition_ai.requests.post", mock_post)

    result = get_nutrition_from_ai("200g grilled chicken breast")

    assert result == fake_nutrition
    mock_post.assert_called_once()

    # Confirm the actual user description was sent, not a hardcoded string
    sent_payload = mock_post.call_args.kwargs["json"]
    assert sent_payload["contents"][0]["parts"][0]["text"] == "200g grilled chicken breast"

    # Confirm the configured model and API key were used
    assert "gemini-test-model" in mock_post.call_args.args[0]
    assert mock_post.call_args.kwargs["headers"]["x-goog-api-key"] == "test-key"


def test_get_nutrition_from_ai_requires_api_key(monkeypatch):
    monkeypatch.setattr("app.ai.nutrition_ai.settings", _fake_settings(api_key=""))

    with pytest.raises(ValueError, match="GEMINI_API_KEY is not configured"):
        get_nutrition_from_ai("one banana")


def test_get_nutrition_from_ai_handles_timeout(monkeypatch):
    monkeypatch.setattr("app.ai.nutrition_ai.settings", _fake_settings())
    monkeypatch.setattr(
        "app.ai.nutrition_ai.requests.post",
        MagicMock(side_effect=requests.Timeout),
    )

    with pytest.raises(ValueError, match="timed out"):
        get_nutrition_from_ai("one banana")


def test_get_nutrition_from_ai_reports_invalid_api_key(monkeypatch):
    monkeypatch.setattr("app.ai.nutrition_ai.settings", _fake_settings())
    response = MagicMock()
    response.status_code = 401
    response.text = ""
    response.raise_for_status.side_effect = requests.HTTPError(response=response)
    monkeypatch.setattr(
        "app.ai.nutrition_ai.requests.post", MagicMock(return_value=response)
    )

    with pytest.raises(ValueError, match="rejected GEMINI_API_KEY"):
        get_nutrition_from_ai("one banana")