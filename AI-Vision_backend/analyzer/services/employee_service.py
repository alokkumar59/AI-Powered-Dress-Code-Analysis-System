from ..models import Employee


def create_employee(
    name,
    employee_id,
    project,
    mesh_id
):

    employee = Employee.objects.create(
        name=name,
        employee_id=employee_id,
        project=project,
        mesh_id=mesh_id
    )

    return employee


def get_employee_by_mesh_id(mesh_id):

    try:

        return Employee.objects.get(
            mesh_id=mesh_id
        )

    except Employee.DoesNotExist:

        return None