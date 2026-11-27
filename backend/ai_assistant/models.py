from django.db import models
from django.conf import settings
from loans.models import LoanApplication

class AIRecommendation(models.Model):
    class FeatureType(models.TextChoices):
        RECOMMENDATION = 'RECOMMENDATION', 'Product Recommendation'
        DOC_CHECKLIST = 'DOC_CHECKLIST', 'Application Assistant'
        SUMMARY = 'SUMMARY', 'Financial Summary'

    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='ai_recommendations')
    loan_application = models.ForeignKey(
        LoanApplication,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='ai_summaries'
    )
    feature_type = models.CharField(max_length=20, choices=FeatureType.choices, default=FeatureType.RECOMMENDATION)
    prompt = models.TextField()
    response = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"AI Advice for {self.customer.username} ({self.get_feature_type_display()})"