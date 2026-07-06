import csv

from django.http import HttpResponse

from rest_framework.decorators import (
    api_view
)

from ..decorators.auth import jwt_required


from ..models import Person


# @jwt_required
@api_view(["GET"])
def export_report(request):

    persons = Person.objects.all().order_by(
        "-created_at"
    )

    response = HttpResponse(
        content_type="text/csv"
    )

    response[
        "Content-Disposition"
    ] = (
        'attachment; filename="dress_report.csv"'
    )

    writer = csv.writer(response)

    writer.writerow([
        "Gender",
        "Type",
        "Upper",
        "Lower",
        "Footwear",
        "Accessories",
        "Score",
        "Compliance",
        "Summary",
        "Created At"
    ])

    for person in persons:

        writer.writerow([

            person.gender,

            person.cloth_type,

            person.upper,

            person.lower,

            person.footwear,

            person.accessories,

            person.feedback,

            person.office_fit,

            person.summary,

            person.created_at.strftime(
                "%Y-%m-%d %H:%M:%S"
            )
        ])

    return response