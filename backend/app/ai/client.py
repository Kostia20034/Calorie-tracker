import json

import requests

from app.core.config import settings

# Two free models with the same request format. The second is used only when the first one fails.
MODELS = [
    {
        "url": "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        "model": "gemini-3.5-flash-lite",
        "key_setting": "gemini_api_key",
    },
    {
        "url": "https://integrate.api.nvidia.com/v1/chat/completions",
        "model": "nvidia/nemotron-3.5-super-vl-120b-a12b",
        "key_setting": "nvidia_api_key",
    },
]


def ask_ai(content) -> dict:
    """Send a prompt (text, or text plus a photo) and return the JSON object the AI answers with."""
    models = [m for m in MODELS if getattr(settings, m["key_setting"])]
    if not models:
        raise ValueError("AI is not configured. Set GEMINI_API_KEY or AI_API_KEY.")

    # Free models are often overloaded for a moment, so go through the list twice.
    for model in models * 2:
        try:
            response = requests.post(
                model["url"],
                headers={"Authorization": f"Bearer {getattr(settings, model['key_setting'])}"},
                json={
                    "model": model["model"],
                    "messages": [{"role": "user", "content": content}],
                    "temperature": 0,
                },
                timeout=30,
            )
            response.raise_for_status()
            return _read_json(response.json()["choices"][0]["message"]["content"])
        except (requests.RequestException, KeyError, IndexError, TypeError, ValueError) as error:
            # Only the type: the full error can hold the request details.
            print(f"AI model {model['model']} failed: {type(error).__name__}")

    raise ValueError("The AI is busy right now. Try again in a minute.")


def _read_json(text: str) -> dict:
    """Models often wrap JSON in ```json fences, so keep only the part between the outer braces."""
    return json.loads(text[text.index("{") : text.rindex("}") + 1])
