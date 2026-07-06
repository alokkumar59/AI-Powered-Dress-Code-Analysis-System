import json
import re


def parse_json_strict(text: str):

    if not text:
        return None, "empty"

    text = text.strip()

    # Direct parse
    try:

        return json.loads(text), None

    except Exception:
        pass

    # Extract JSON block
    match = re.search(
        r"\{.*\}",
        text,
        re.DOTALL
    )

    if match:

        try:

            return (
                json.loads(match.group(0)),
                None
            )

        except Exception:
            pass

    return None, "invalid_json"