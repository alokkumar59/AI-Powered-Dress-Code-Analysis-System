import time

from rest_framework.decorators import (
    api_view
)

from rest_framework.response import (
    Response
)

from ..models import Person
from ..decorators.auth import jwt_required

from ..services import (
    generate_dashboard_summary,
    get_recent_persons
)

from ..serializers import (
    PersonSerializer
)
from ..pagination import PersonPagination  # if separated file




@jwt_required
@api_view(["GET"])
def get_summary(request):

    start = time.perf_counter()

    persons = Person.objects.all().order_by(
        "-created_at"
    )

    summary = generate_dashboard_summary(
        persons
    )

    print(
        f"[TIME] get_summary: "
        f"{time.perf_counter() - start:.3f}s"
    )

    return Response(summary)


# @jwt_required
@api_view(["GET"])
def all_persons_data(request):

    start = time.perf_counter()

    persons = Person.objects.all().order_by("-id")

    paginator = PersonPagination()
    paginated_persons = paginator.paginate_queryset(persons, request)

    serializer = PersonSerializer(
        paginated_persons,
        many=True
    )

    print(
        f"[TIME] all_persons_data: {time.perf_counter() - start:.3f}s"
    )

    return paginator.get_paginated_response(serializer.data)