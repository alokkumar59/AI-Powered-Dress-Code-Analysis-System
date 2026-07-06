# serializers/person_serializers.py

from rest_framework.serializers import (
    ModelSerializer
)
from .employee_serializer import EmployeeSerializer


from ..models import Person


class PersonSerializer(ModelSerializer):
    employee = EmployeeSerializer()

    class Meta:

        model = Person

        fields = "__all__"