import json
import threading
import time

from django.db import close_old_connections

from ..models import  (
    Person,
    Employee
)


def save_person(
    parsed_output,
    raw_output,
    face_number
):

    start = time.perf_counter()

    try:

        close_old_connections()
        
            # =========================
        # FIND EMPLOYEE
        # =========================
        employee = Employee.objects.filter(
            mesh_id=face_number
        ).first()
        
        
        if not employee:
            raise ValueError(
        f"No employee found for mesh_id: {face_number}"
    )

        suggestions = parsed_output.get(
            "suggestions",
            []
        )

        if isinstance(
            suggestions,
            (list, dict)
        ):
            suggestions = json.dumps(
                suggestions,
                ensure_ascii=False
            )

        Person.objects.create(
            employee=employee, # new added

            mesh_id=face_number,

            gender=parsed_output.get(
                "gender",
                ""
            ),

            cloth_type=parsed_output.get(
                "type",
                ""
            ),

            confidence=int(
                parsed_output.get(
                    "confidence",
                    0
                )
            ),

            upper=parsed_output.get(
                "upper",
                ""
            ),

            lower=parsed_output.get(
                "lower",
                ""
            ),

            footwear=parsed_output.get(
                "footwear",
                ""
            ),

            accessories=parsed_output.get(
                "accessories",
                ""
            ),

            office_fit=parsed_output.get(
                "office_fit",
                ""
            ),

            summary=parsed_output.get(
                "summary",
                ""
            ),

            feedback=int(
                parsed_output.get(
                    "scores",
                    0
                )
            ),

            suggestions=suggestions,

            raw_response=raw_output
        )

        print(
            f"[TIME] save_person: "
            f"{time.perf_counter() - start:.3f}s"
        )

    except Exception as e:

        print("[ERROR] save_person:", e)


def save_person_async(
    parsed_output,
    raw_output,
    face_number
):

    threading.Thread(
        target=save_person,
        args=(
            parsed_output,
            raw_output,
            face_number
        ),
        daemon=True
    ).start()


def get_recent_persons(limit=10):
    persons = Person.objects.select_related("employee").order_by("-id")[:limit]

    return [
        {
            "person_id": p.id,
            "mesh_id": p.mesh_id,
            "gender": p.gender,
            "cloth_type": p.cloth_type,
            "employee": {
                "id": p.employee.id,
                "employee_id": p.employee.employee_id,
                "name": p.employee.name,
                "project": p.employee.project,
                "mesh_id": p.employee.mesh_id,
            }
        }
        for p in persons
    ]

def get_total_persons():

    return Person.objects.count()