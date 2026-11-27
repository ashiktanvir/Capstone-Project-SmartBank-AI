from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import AIRecommendation
from .serializers import AIRecommendationSerializer
from .services import get_loan_recommendation

class AIAdvisoryView(generics.ListCreateAPIView):
    serializer_class = AIRecommendationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return AIRecommendation.objects.filter(customer=self.request.user).order_by('-created_at')

    def create(self, request, *args, **kwargs):
        goal = request.data.get('goal', 'Personal financial need')
        desired_amount = request.data.get('desired_amount', 100000)
        tenure_months = request.data.get('tenure_months', 24)

        prompt, ai_text = get_loan_recommendation(request.user, goal, desired_amount, tenure_months)
        record = AIRecommendation.objects.create(
            customer=request.user,
            feature_type=AIRecommendation.FeatureType.RECOMMENDATION,
            prompt=prompt,
            response=ai_text,
        )
        return Response(AIRecommendationSerializer(record).data, status=status.HTTP_201_CREATED)