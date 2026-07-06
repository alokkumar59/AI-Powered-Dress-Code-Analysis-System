import json
import time

from rest_framework.decorators import (
    api_view,
    parser_classes
)

from rest_framework.parsers import (
    MultiPartParser,
    FormParser
)

from rest_framework.response import Response

from ..services import (
    call_ollama,
    generate_face_id,
    save_person_async
)

from ..utils import (
    encode_image,
    parse_json_strict,
    normalize_outfit_result,
    is_friday_today
)

from ..prompts import (
    FORMAL_PROMPT,
    CASUAL_FRIDAY_PROMPT,
    STRICT_JSON_RETRY_PROMPT
)


@api_view(["GET"])
def home(request):

    return Response({
        "message":
        "DressSense Django Backend Running"
    })


@api_view(["POST"])
@parser_classes([
    MultiPartParser,
    FormParser
])
def analyze_outfit(request):

    total_start = time.perf_counter()

    if "image" not in request.FILES:

        return Response(
            {
                "success": False,
                "error": "No image uploaded"
            },
            status=400
        )

    try:

        # =========================
        # IMAGE ENCODE
        # =========================
        base64_image = encode_image(
            request.FILES["image"]
        )

        # =========================
        # DAY CHECK
        # =========================
        is_friday = is_friday_today()

        selected_prompt = (
            CASUAL_FRIDAY_PROMPT
            if is_friday
            else FORMAL_PROMPT
        )

        # =========================
        # OLLAMA CALL
        # =========================
        raw_output, done_reason, debug = (
            call_ollama(
                base64_image,
                selected_prompt,
                num_predict=260
            )
        )

        parsed, err = parse_json_strict(
            raw_output
        )

        # =========================
        # RETRY
        # =========================
        if err or done_reason == "length":

            raw_output_retry, done_reason_retry, debug_retry = (
                call_ollama(
                    base64_image,
                    STRICT_JSON_RETRY_PROMPT,
                    num_predict=320
                )
            )

            parsed_retry, err_retry = (
                parse_json_strict(
                    raw_output_retry
                )
            )

            if (
                not err_retry
                and isinstance(parsed_retry, dict)
            ):

                parsed = parsed_retry

                raw_output = raw_output_retry

                done_reason = done_reason_retry

                debug = debug_retry

                err = None

        # =========================
        # VALIDATION
        # =========================
        if err or not isinstance(parsed, dict):

            return Response(
                {
                    "success": False,
                    "error":
                    "Model did not return valid JSON",

                    "raw": raw_output,

                    "ollama_result": debug
                },
                status=502
            )

        # =========================
        # NORMALIZE
        # =========================
        result_obj = normalize_outfit_result(
            parsed
        )

        # =========================
        # OFFICE FIT LOGIC
        # =========================
        outfit_type = (
            result_obj.get("type") or ""
        ).lower()

        if is_friday:

            if outfit_type == "casual":

                result_obj["office_fit"] = (
                    "Compliance"
                )

            else:

                result_obj["office_fit"] = (
                    "Non-Compliance"
                )

        else:

            if outfit_type in (
                "formal",
                "semi-formal"
            ):

                result_obj["office_fit"] = (
                    "Compliance"
                )

            else:

                result_obj["office_fit"] = (
                    "Non-Compliance"
                )

        # =========================
        # FACE ID
        # =========================
        face_descriptor = request.data.get(
            "faceDescriptor"
        )

        face_number = generate_face_id(
            face_descriptor
        )

        # =========================
        # RAW PRETTY
        # =========================
        raw_pretty = json.dumps(
            result_obj,
            ensure_ascii=False,
            indent=2
        )

        # =========================
        # ASYNC SAVE
        # =========================
        save_person_async(
            result_obj,
            raw_pretty,
            face_number
        )

        print(
            f"[TIME] analyze_outfit: "
            f"{time.perf_counter() - total_start:.3f}s"
        )

        return Response({

            "success": True,

            "result": result_obj,

            "raw": raw_pretty
        })

    except Exception as e:

        print(e)

        return Response(
            {
                "success": False,
                "error": str(e)
            },
            status=500
        )