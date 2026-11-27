from decimal import Decimal
from rest_framework import serializers
from .models import Account, Transaction


class AccountSerializer(serializers.ModelSerializer):
    account_type_display = serializers.CharField(source='get_account_type_display', read_only=True)

    class Meta:
        model = Account
        fields = [
            'id', 'account_number', 'account_type', 'account_type_display',
            'balance', 'status', 'created_at',
        ]


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = [
            'id', 'reference_number', 'transaction_type',
            'amount', 'balance_after', 'description', 'created_at',
        ]


class FundTransferSerializer(serializers.Serializer):
    MIN_BALANCES = {
        Account.AccountType.SAVINGS: Decimal('500.00'),
        Account.AccountType.CURRENT: Decimal('1000.00'),
    }

    recipient_account_number = serializers.CharField(max_length=20)
    amount = serializers.DecimalField(max_digits=14, decimal_places=2, min_value=Decimal('1.00'))
    note = serializers.CharField(max_length=150, required=False, allow_blank=True, default='')

    def validate_recipient_account_number(self, value):
        return value.strip().upper()