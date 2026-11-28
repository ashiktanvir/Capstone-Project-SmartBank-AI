from decimal import Decimal
from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Account, Transaction
from .serializers import AccountSerializer, TransactionSerializer, FundTransferSerializer


class AccountViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AccountSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Account.objects.filter(customer=self.request.user).order_by('id')

    @action(detail=True, methods=['get'])
    def statement(self, request, pk=None):
        account = self.get_object()
        start_date = request.query_params.get('start_date')
        end_date = request.query_params.get('end_date')

        if not start_date or not end_date:
            return Response(
                {'error': 'Both start_date and end_date query parameters are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        qs = account.transactions.filter(
            created_at__date__gte=start_date,
            created_at__date__lte=end_date,
        ).order_by('created_at', 'id')

        credit_qs = [t for t in qs if t.transaction_type == 'CREDIT']
        debit_qs = [t for t in qs if t.transaction_type == 'DEBIT']

        total_credits = sum((t.amount for t in credit_qs), Decimal('0.00'))
        total_debits = sum((t.amount for t in debit_qs), Decimal('0.00'))

        min_required = account.get_min_balance()
        available_balance = max(Decimal('0.00'), account.balance - min_required)

        full_name = getattr(getattr(request.user, 'profile', None), 'full_name', '') or request.user.username

        return Response({
            'account': {
                'id': account.id,
                'account_number': account.account_number,
                'account_type': account.get_account_type_display(),
                'current_balance': available_balance,
                'ledger_balance': account.balance,
                'minimum_balance': min_required,
                'status': account.status,
                'holder_name': full_name,
                'email': request.user.email,
            },
            'summary': {
                'total_credits': total_credits,
                'total_debits': total_debits,
                'credit_count': len(credit_qs),
                'debit_count': len(debit_qs),
                'transaction_count': qs.count(),
            },
            'transactions': TransactionSerializer(qs, many=True).data,
        })

    def _send_transfer_emails(self, sender, recipient, sender_name, recipient_name, amount, debit_txn, credit_txn, note):
        timestamp = timezone.localtime(debit_txn.created_at).strftime('%d %b %Y, %I:%M %p')
        note_line = f"Note             : {note}\n" if note else ""

        # 1. Debit Alert Email to Sender
        if sender.customer.email:
            send_mail(
                subject=f"SmartBank AI Debit Alert — ৳{amount:,.2f} Transferred ({debit_txn.reference_number})",
                message=(
                    f"Dear {sender_name},\n\n"
                    f"Your account has been debited for an outgoing fund transfer.\n\n"
                    f"--- Transaction Receipt ---\n"
                    f"Reference No.    : {debit_txn.reference_number}\n"
                    f"Date & Time      : {timestamp}\n"
                    f"From Account     : {sender.account_number} ({sender.get_account_type_display()})\n"
                    f"To Account       : {recipient.account_number} ({recipient_name})\n"
                    f"Amount Debited   : ৳{amount:,.2f}\n"
                    f"{note_line}"
                    f"Available Balance: ৳{sender.balance:,.2f}\n"
                    f"---------------------------\n\n"
                    f"If you did not authorize this transaction, please contact SmartBank AI Support immediately.\n\n"
                    f"Regards,\nSmartBank AI Digital Banking"
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[sender.customer.email],
                fail_silently=True,
            )

        # 2. Credit Alert Email to Recipient
        if recipient.customer.email:
            send_mail(
                subject=f"SmartBank AI Credit Alert — ৳{amount:,.2f} Received ({credit_txn.reference_number})",
                message=(
                    f"Dear {recipient_name},\n\n"
                    f"Your account has been credited with an incoming fund transfer.\n\n"
                    f"--- Transaction Receipt ---\n"
                    f"Reference No.    : {credit_txn.reference_number}\n"
                    f"Date & Time      : {timestamp}\n"
                    f"Credited Account : {recipient.account_number} ({recipient.get_account_type_display()})\n"
                    f"Sender           : {sender_name} ({sender.account_number})\n"
                    f"Amount Credited  : ৳{amount:,.2f}\n"
                    f"{note_line}"
                    f"Available Balance: ৳{recipient.balance:,.2f}\n"
                    f"---------------------------\n\n"
                    f"Regards,\nSmartBank AI Digital Banking"
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[recipient.customer.email],
                fail_silently=True,
            )

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def transfer(self, request, pk=None):
        sender_ref = self.get_object()
        serializer = FundTransferSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        recipient_acc_num = serializer.validated_data['recipient_account_number']
        amount = serializer.validated_data['amount']
        note = serializer.validated_data.get('note', '').strip()

        if sender_ref.account_number == recipient_acc_num:
            return Response(
                {'error': 'You cannot transfer funds to the same account.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        sender = Account.objects.select_for_update().get(pk=sender_ref.pk)
        if sender.status != Account.Status.ACTIVE:
            return Response(
                {'error': 'Your account is not active for outgoing transfers.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        recipient = Account.objects.select_for_update().filter(account_number=recipient_acc_num).first()
        if not recipient:
            return Response(
                {'error': f'Recipient account "{recipient_acc_num}" was not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        if recipient.status != Account.Status.ACTIVE:
            return Response(
                {'error': 'Recipient account is not active and cannot receive funds.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        min_required = FundTransferSerializer.MIN_BALANCES.get(sender.account_type, Decimal('500.00'))
        remaining_balance = sender.balance - amount

        if remaining_balance < min_required:
            max_transferable = max(Decimal('0.00'), sender.balance - min_required)
            return Response(
                {
                    'error': (
                        f'Insufficient transferable balance. A minimum balance of ৳{min_required:,.2f} '
                        f'must remain in your {sender.get_account_type_display()}. '
                        f'Maximum transferable amount: ৳{max_transferable:,.2f}.'
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        sender.balance = remaining_balance
        sender.save()

        recipient.balance += amount
        recipient.save()

        recipient_name = (
            getattr(getattr(recipient.customer, 'profile', None), 'full_name', '')
            or recipient.customer.username
        )
        sender_name = (
            getattr(getattr(sender.customer, 'profile', None), 'full_name', '')
            or sender.customer.username
        )
        note_suffix = f" ({note})" if note else ""

        debit_txn = Transaction.objects.create(
            account=sender,
            transaction_type=Transaction.TransactionType.DEBIT,
            amount=amount,
            balance_after=sender.balance,
            description=f"Fund Transfer to {recipient_name} [{recipient.account_number}]{note_suffix}",
        )

        credit_txn = Transaction.objects.create(
            account=recipient,
            transaction_type=Transaction.TransactionType.CREDIT,
            amount=amount,
            balance_after=recipient.balance,
            description=f"Fund Transfer from {sender_name} [{sender.account_number}]{note_suffix}",
        )

        self._send_transfer_emails(
            sender=sender,
            recipient=recipient,
            sender_name=sender_name,
            recipient_name=recipient_name,
            amount=amount,
            debit_txn=debit_txn,
            credit_txn=credit_txn,
            note=note,
        )

        return Response({
            'message': f'Successfully transferred ৳{amount:,.2f} to {recipient_name} ({recipient.account_number}).',
            'reference_number': debit_txn.reference_number,
            'new_balance': sender.balance,
            'recipient_name': recipient_name,
        }, status=status.HTTP_200_OK)