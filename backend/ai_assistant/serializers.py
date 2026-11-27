from rest_framework import serializers
from .models import AIRecommendation

class AIRecommendationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIRecommendation
        fields = ['id', 'feature_type', 'loan_application', 'prompt', 'response', 'created_at']
        read_only_fields = ['prompt', 'response', 'created_at']