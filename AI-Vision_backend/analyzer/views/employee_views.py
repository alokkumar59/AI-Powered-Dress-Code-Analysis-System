from rest_framework.decorators import api_view
from rest_framework.response import Response

from ..services import (
    create_employee
)

@api_view(["POST"])
def register_face(request):

    try:

        name = request.data.get("name")

        employee_id = request.data.get(
            "employee_id"
        )

        project = request.data.get(
            "project"
        )

        mesh_id = request.data.get(
            "mesh_id"
        )

        if not all([
            name,
            employee_id,
            project,
            mesh_id
        ]):

            return Response(
                {
                    "success": False,
                    "error": "Missing fields"
                },
                status=400
            )

        employee = create_employee(
            name,
            employee_id,
            project,
            mesh_id
        )

        return Response({

            "success": True,

            "message": "Face Registered Successfully",

            "employee": {
                "id": employee.id,
                "name": employee.name,
                "employee_id": employee.employee_id,
                "project": employee.project,
                "mesh_id": employee.mesh_id
            }
        })

    except Exception as e:

        return Response(
            {
                "success": False,
                "error": str(e)
            },
            status=500
        )