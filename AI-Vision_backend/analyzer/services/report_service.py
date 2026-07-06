from collections import defaultdict

from django.db.models import (
    Avg,
    Count
)

from django.db.models.functions import (
    TruncDay
)

from ..models import Person


def calculate_percentage(value, total):

    if total == 0:
        return 0

    return round(
        (value / total) * 100,
        2
    )


def generate_dashboard_summary(
    persons
):

    total = persons.count()

    males = persons.filter(
        gender="Male"
    ).count()

    females = persons.filter(
        gender="Female"
    ).count()

    formal = persons.filter(
        cloth_type="Formal"
    ).count()

    semi_formal = persons.filter(
        cloth_type="Semi-formal"
    ).count()

    casual = persons.filter(
        cloth_type="Casual"
    ).count()

    avg_score = persons.aggregate(
        avg_score=Avg("feedback")
    )["avg_score"] or 0

    approved_count = persons.filter(
        office_fit__iexact="Compliance"
    ).count()

    flagged_count = persons.filter(
        office_fit__iexact="Non-Compliance"
    ).count()

    compliance_rate = calculate_percentage(
        approved_count,
        total
    )

    activity_data = (
        persons
        .annotate(day=TruncDay("created_at"))
        .values("day")
        .annotate(count=Count("id"))
        .order_by("day")
    )

    day_map = defaultdict(int)

    for item in activity_data:

        day_name = item[
            "day"
        ].strftime("%a")

        day_map[day_name] += item["count"]

    ordered_days = [
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri"
    ]

    recent_activity = [
        {
            "day": day,
            "count": day_map.get(day, 0)
        }
        for day in ordered_days
    ]

    return {

        "overview": {

            "total_analyses": total,

            "avg_score": round(
                avg_score,
                2
            ),

            "compliance_rate": compliance_rate,

            "review_flagged": flagged_count,

            "male_count": males,

            "female_count": females
        },

        "category_distribution": [

            {
                "name": "Formal",
                "count": formal,
                "percentage": calculate_percentage(
                    formal,
                    total
                )
            },

            {
                "name": "Semi-formal",
                "count": semi_formal,
                "percentage": calculate_percentage(
                    semi_formal,
                    total
                )
            },

            {
                "name": "Casual",
                "count": casual,
                "percentage": calculate_percentage(
                    casual,
                    total
                )
            }
        ],

        "recent_activity": recent_activity
    }