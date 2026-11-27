from django.contrib import admin
from .models import LoanProduct, LoanApplication

@admin.register(LoanProduct)
class LoanProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'interest_rate', 'max_amount', 'max_tenure_months', 'status')
    list_filter = ('status',)

@admin.register(LoanApplication)
class LoanApplicationAdmin(admin.ModelAdmin):
    list_display = ('application_number', 'customer', 'loan_product', 'requested_amount', 'status', 'created_at')
    list_filter = ('status', 'employment_type')
    search_fields = ('application_number', 'customer__username')