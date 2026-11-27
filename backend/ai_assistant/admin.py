from django.contrib import admin
from .models import AIRecommendation

@admin.register(AIRecommendation)
class AIRecommendationAdmin(admin.ModelAdmin):
    list_display = ('customer', 'feature_type', 'created_at')
    list_filter = ('feature_type',)