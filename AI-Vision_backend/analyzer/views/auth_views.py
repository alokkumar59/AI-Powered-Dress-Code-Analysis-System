import json
import datetime

import jwt

from django.conf import settings

from django.contrib.auth import (
    authenticate
)

from rest_framework.decorators import (
    api_view
)

from rest_framework.response import (
    Response
)


@api_view(["POST"])
def login(request):

    try:

        data = json.loads(request.body)

        username = data.get("username")

        password = data.get("password")

        if not username or not password:

            return Response(
                {
                    "error":
                    "Missing credentials"
                },
                status=400
            )

        user = authenticate(
            username=username,
            password=password
        )

        if user is None:

            return Response(
                {
                    "error":
                    "Invalid credentials"
                },
                status=401
            )

        payload = {

            "user_id": user.id,

            "exp":
            datetime.datetime.utcnow()
            + datetime.timedelta(hours=1),

            "iat":
            datetime.datetime.utcnow()
        }

        token = jwt.encode(
            payload,
            settings.SECRET_KEY,
            algorithm="HS256"
        )

        return Response(
            {
                "token": token
            }
        )

    except Exception as e:

        return Response(
            {
                "error": str(e)
            },
            status=500
        )