def safe_int(value, default=0):

    try:
        return int(value)

    except Exception:
        return default


def normalize_outfit_result(obj: dict):

    out = {

        "type": "Unknown",

        "gender": "",

        "scores": 0,

        "upper": "",

        "lower": "",

        "footwear": "",

        "accessories": "",

        "feedback": ["", "", ""],

        "office_fit": "",

        "summary": "",

        "suggestions": ["", "", ""]
    }

    if not isinstance(obj, dict):
        return out

    # Basic fields
    out["type"] = (
        obj.get("type") or "Unknown"
    )

    out["gender"] = (
        obj.get("gender") or ""
    )

    out["upper"] = (
        obj.get("upper") or ""
    )

    out["lower"] = (
        obj.get("lower") or ""
    )

    out["footwear"] = (
        obj.get("footwear") or ""
    )

    out["accessories"] = (
        obj.get("accessories") or ""
    )

    out["office_fit"] = (
        obj.get("office_fit") or ""
    )

    out["summary"] = (
        obj.get("summary") or ""
    )

    # Scores
    score = obj.get("scores", 0)

    try:
        score = int(round(float(score)))

    except Exception:
        score = 0

    if score < 0:
        score = 0

    if score > 10:
        score = 10

    out["scores"] = score

    # Feedback
    feedback = obj.get(
        "feedback",
        []
    )

    if isinstance(feedback, str):
        feedback = [feedback]

    if not isinstance(feedback, list):
        feedback = []

    feedback = [
        str(item)
        for item in feedback
    ]

    while len(feedback) < 3:
        feedback.append("")

    out["feedback"] = feedback[:3]

    # Suggestions
    suggestions = obj.get(
        "suggestions",
        []
    )

    if isinstance(suggestions, str):
        suggestions = [suggestions]

    if not isinstance(
        suggestions,
        list
    ):
        suggestions = []

    suggestions = [
        str(item)
        for item in suggestions
    ]

    while len(suggestions) < 3:
        suggestions.append("")

    out["suggestions"] = suggestions[:3]

    return out