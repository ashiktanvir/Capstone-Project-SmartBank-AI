from django.urls import path
from .views import LoanAdvisorAPIView

urlpatterns = [
    path('advisor/', LoanAdvisorAPIView.as_view(), name='ai-loan-advisor'),
]