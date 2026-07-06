import requests
from requests.adapters import HTTPAdapter


OLLAMA_URL = "http://192.168.29.39:8002/"

MODEL = "qwen3.5:2b"


session = requests.Session()

adapter = HTTPAdapter(
    pool_connections=50,
    pool_maxsize=50
)

session.mount("http://", adapter)
session.mount("https://", adapter)


def call_ollama(
    base64_image,
    prompt,
    num_predict=260
):

    payload = {
        "model": MODEL,
        "messages": [
            {
                "role": "user",
                "content": prompt,
                "images": [base64_image]
            }
        ],
        "stream": False,
        "think": False,
        "format": "json",
        "options": {
            "temperature": 0,
            "num_predict": num_predict
        }
    }

    response = session.post(
        OLLAMA_URL,
        json=payload,
        timeout=(2, 25)
    )

    response.raise_for_status()

    data = response.json()

    message = data.get("message", {})

    content = (
        message.get("content") or ""
    ).strip()

    done_reason = data.get("done_reason")

    return content, done_reason, data