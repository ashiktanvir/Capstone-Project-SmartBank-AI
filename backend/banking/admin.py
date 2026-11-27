from django.contrib import admin
from .models import Account, Transaction


@admin.register(Account)
class AccountAdmin(admin.ModelAdmin):
    list_display = ('account_number', 'customer', 'account_type', 'balance', 'status', 'created_at')
    list_filter = ('account_type', 'status')
    search_fields = ('account_number', 'customer__username', 'customer__email')

    def get_readonly_fields(self, request, obj=None):
        if obj:  # Existing account: prevent manual balance edits that desync the ledger
            return ('account_number', 'balance', 'created_at')
        return ('account_number', 'created_at')


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ('reference_number', 'account', 'transaction_type', 'amount', 'balance_after', 'created_at')
    list_filter = ('transaction_type', 'created_at')
    search_fields = ('reference_number', 'account__account_number', 'description')
    readonly_fields = ('reference_number', 'created_at')