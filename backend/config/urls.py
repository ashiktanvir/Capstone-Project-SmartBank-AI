from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from users.views import RegisterView, UserProfileView, EmailTokenObtainPairView
from banking.views import AccountViewSet
from loans.views import LoanProductViewSet, LoanApplicationViewSet
from ai_assistant.views import AIAdvisoryView

router = DefaultRouter()
router.register(r'accounts', AccountViewSet, basename='accounts')
router.register(r'loan-products', LoanProductViewSet, basename='loan-products')
router.register(r'loan-applications', LoanApplicationViewSet, basename='loan-applications')

urlpatterns = [
    path('admin/', admin.site.urls),

    # Auth Endpoints (Email-based JWT Login)
    path('api/auth/register/', RegisterView.as_view(), name='register'),
    path('api/auth/login/', EmailTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/profile/', UserProfileView.as_view(), name='user_profile'),

    # AI Advisory Endpoints
    path('api/ai/recommend/', AIAdvisoryView.as_view(), name='ai_recommend'),
    path('api/ai/recommendations/', AIAdvisoryView.as_view(), name='ai_recommendations'),

    # Modular ViewSets (/api/accounts/, /api/loan-products/, /api/loan-applications/)
    path('api/', include(router.urls)),
]