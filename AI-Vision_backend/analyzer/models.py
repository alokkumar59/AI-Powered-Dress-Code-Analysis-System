# models.py

from django.db import models


class Employee(models.Model):

    id = models.AutoField(primary_key=True)

    employee_id = models.CharField(
        max_length=50,
        unique=True
    )

    name = models.CharField(
        max_length=100
    )

    project = models.CharField(
        max_length=100
    )

    mesh_id = models.CharField(
        max_length=100,
        unique=True,
        db_index=True

    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):

        return f"{self.employee_id} - {self.name}"




class Person(models.Model):

    # 🔹 Core Info
    id = models.AutoField(primary_key=True)
    
    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="persons"
    )
    
    mesh_id = models.CharField(
        max_length=100,
        null=True,
        blank=True,
        db_index=True

    )
    

    gender = models.CharField(
        max_length=10,
        blank=True
    )

    cloth_type = models.CharField(
        max_length=50,
        blank=True
    )

    # 🔹 Scores
    confidence = models.PositiveSmallIntegerField(
        default=0
    )

    feedback = models.PositiveSmallIntegerField(
        default=0
    )

    # 🔹 Outfit Details
    upper = models.TextField(blank=True)

    lower = models.TextField(blank=True)

    footwear = models.TextField(blank=True)

    accessories = models.TextField(blank=True)

    # 🔹 Compliance
    office_fit = models.CharField(
        max_length=20,
        blank=True
    )

    # 🔹 AI Output
    summary = models.TextField(blank=True)

    suggestions = models.JSONField(
        default=list,
        blank=True
    )

    # 🔹 Debug
    raw_response = models.JSONField(
        null=True,
        blank=True
    )

    # 🔹 Metadata
    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):

        return (
            f"{self.gender} | "
            f"{self.cloth_type} | "
            f"{self.feedback}"
        )