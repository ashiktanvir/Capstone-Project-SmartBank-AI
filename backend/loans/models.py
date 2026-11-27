import uuid
from django.db import models
from django.conf import settings

class LoanProduct(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active'
        INACTIVE = 'INACTIVE', 'Inactive'

    name = models.CharField(max_length=100)
    description = models.TextField()
    interest_rate = models.DecimalField(max_digits=5, decimal_places=2)
    max_amount = models.DecimalField(max_digits=12, decimal_places=2)
    max_tenure_months = models.PositiveIntegerField()
    eligibility = models.TextField()
    required_documents = models.TextField()
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.interest_rate}%)"


class LoanApplication(models.Model):
    class EmploymentType(models.TextChoices):
        SALARIED = 'SALARIED', 'Salaried'
        BUSINESS = 'BUSINESS', 'Business'
        SELF_EMPLOYED = 'SELF_EMPLOYED', 'Self-Employed'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        UNDER_REVIEW = 'UNDER_REVIEW', 'Under Review'
        APPROVED = 'APPROVED', 'Approved'
        REJECTED = 'REJECTED', 'Rejected'

    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='loan_applications')
    loan_product = models.ForeignKey(LoanProduct, on_delete=models.PROTECT, related_name='applications')
    application_number = models.CharField(max_length=20, unique=True, editable=False)
    requested_amount = models.DecimalField(max_digits=12, decimal_places=2)
    tenure_months = models.PositiveIntegerField()
    purpose = models.CharField(max_length=255)
    monthly_income = models.DecimalField(max_digits=12, decimal_places=2)
    employment_type = models.CharField(max_length=20, choices=EmploymentType.choices)
    existing_obligations = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    status = models.CharField(max_length=15, choices=Status.choices, default=Status.PENDING)
    remarks = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.application_number:
            self.application_number = f"LA-{str(uuid.uuid4().int)[:4]}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.application_number} - {self.loan_product.name} ({self.get_status_display()})"