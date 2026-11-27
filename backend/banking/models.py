import uuid
import random
from decimal import Decimal
from django.core.exceptions import ValidationError
from django.db import models
from django.conf import settings


def generate_account_number(prefix='SB'):
    while True:
        acc_num = f"{prefix}-{random.randint(10000000, 99999999)}"
        if not Account.objects.filter(account_number=acc_num).exists():
            return acc_num


class Account(models.Model):
    class AccountType(models.TextChoices):
        SAVINGS = 'SAVINGS', 'Savings Account'
        CURRENT = 'CURRENT', 'Current Account'

    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active'
        DORMANT = 'DORMANT', 'Dormant'
        CLOSED = 'CLOSED', 'Closed'

    MIN_OPENING_BALANCES = {
        AccountType.SAVINGS: Decimal('500.00'),
        AccountType.CURRENT: Decimal('1000.00'),
    }

    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='accounts')
    account_number = models.CharField(max_length=16, unique=True, blank=True)
    account_type = models.CharField(max_length=10, choices=AccountType.choices, default=AccountType.SAVINGS)
    balance = models.DecimalField(max_digits=14, decimal_places=2, default=0.00)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.ACTIVE)
    created_at = models.DateTimeField(auto_now_add=True)

    def get_min_balance(self) -> Decimal:
        return self.MIN_OPENING_BALANCES.get(self.account_type, Decimal('500.00'))

    def clean(self):
        super().clean()
        min_required = self.get_min_balance()
        if self._state.adding and self.balance is not None and Decimal('0.00') < self.balance < min_required:
            raise ValidationError({
                'balance': f"Minimum opening balance for {self.get_account_type_display()} is ৳{min_required:,.2f}."
            })

    def save(self, *args, **kwargs):
        expected_prefix = 'CA' if self.account_type == self.AccountType.CURRENT else 'SB'
        is_new = self._state.adding

        if is_new:
            if not self.account_number or not self.account_number.startswith(f"{expected_prefix}-"):
                self.account_number = generate_account_number(expected_prefix)
            if self.balance is None or Decimal(self.balance) <= Decimal('0.00'):
                self.balance = self.get_min_balance()

        super().save(*args, **kwargs)

        if is_new and Decimal(self.balance) > Decimal('0.00') and not self.transactions.exists():
            Transaction.objects.create(
                account=self,
                transaction_type=Transaction.TransactionType.CREDIT,
                amount=self.balance,
                balance_after=self.balance,
                description=f"Opening deposit ({self.get_account_type_display()})",
            )

    def __str__(self):
        return f"{self.account_number} - {self.get_account_type_display()} (৳{self.balance})"


class Transaction(models.Model):
    class TransactionType(models.TextChoices):
        CREDIT = 'CREDIT', 'Credit'
        DEBIT = 'DEBIT', 'Debit'

    account = models.ForeignKey(Account, on_delete=models.CASCADE, related_name='transactions')
    reference_number = models.CharField(max_length=24, unique=True, editable=False)
    transaction_type = models.CharField(max_length=10, choices=TransactionType.choices)
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    balance_after = models.DecimalField(max_digits=14, decimal_places=2)
    description = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at', '-id']

    def save(self, *args, **kwargs):
        if not self.reference_number:
            self.reference_number = f"TXN-{uuid.uuid4().hex[:8].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.reference_number} | {self.transaction_type} ৳{self.amount}"