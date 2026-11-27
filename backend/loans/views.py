from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.db.models import Sum
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from banking.models import Account, Transaction
from .models import LoanApplication, LoanProduct
from .serializers import LoanApplicationSerializer, LoanProductSerializer


class LoanProductViewSet(viewsets.ModelViewSet):
    queryset = LoanProduct.objects.filter(status=LoanProduct.Status.ACTIVE).order_by('id')
    serializer_class = LoanProductSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve', 'public_stats']:
            return [AllowAny()]
        return [IsAdminUser()]

    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def public_stats(self, request):
        approved_loans = LoanApplication.objects.filter(status=LoanApplication.Status.APPROVED)
        total_disbursed = approved_loans.aggregate(total=Sum('requested_amount'))['total'] or 0
        total_approved_count = approved_loans.count()
        total_applications = LoanApplication.objects.count()
        return Response({
            'disbursed_capital': float(total_disbursed),
            'approved_loans_count': total_approved_count,
            'total_applications_count': total_applications,
        })


class LoanApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = LoanApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or getattr(user, 'role', '') == 'ADMIN':
            return LoanApplication.objects.select_related('loan_product', 'customer').order_by('-created_at')
        return LoanApplication.objects.filter(customer=user).select_related('loan_product').order_by('-created_at')

    @action(detail=True, methods=['patch'], permission_classes=[IsAdminUser])
    @transaction.atomic
    def review(self, request, pk=None):
        application = self.get_object()
        previous_status = application.status
        new_status = request.data.get('status')
        remarks = request.data.get('remarks', '')

        if previous_status in ['APPROVED', 'REJECTED']:
            return Response(
                {'error': f'This application is already {previous_status} and cannot be modified.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_status not in ['APPROVED', 'REJECTED', 'UNDER_REVIEW']:
            return Response(
                {'error': 'Status must be APPROVED, REJECTED, or UNDER_REVIEW.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        application.status = new_status
        application.remarks = remarks
        application.save()

        disbursed_to = None
        if new_status == 'APPROVED' and previous_status != 'APPROVED':
            account = (
                Account.objects.select_for_update()
                .filter(customer=application.customer, status='ACTIVE')
                .first()
            )
            if not account:
                return Response(
                    {'error': 'Customer has no active Savings or Current account for disbursement.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            account.balance += application.requested_amount
            account.save()
            disbursed_to = account.account_number

            Transaction.objects.create(
                account=account,
                transaction_type=Transaction.TransactionType.CREDIT,
                amount=application.requested_amount,
                balance_after=account.balance,
                description=f"Loan Disbursement — {application.loan_product.name} ({application.application_number})",
            )

            send_mail(
                subject=f"Loan Approved & Disbursed — {application.application_number}",
                message=(
                    f"Dear {application.customer.username},\n\n"
                    f"Your {application.loan_product.name} ({application.application_number}) for "
                    f"৳{application.requested_amount:,.2f} has been APPROVED and disbursed to your "
                    f"{account.get_account_type_display()} ({account.account_number}).\n\n"
                    f"Updated Account Balance: ৳{account.balance:,.2f}\n"
                    f"Officer Remarks: {remarks or 'Approved'}\n\n"
                    f"Regards,\nSmartBank AI Credit Team"
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[application.customer.email],
                fail_silently=True,
            )

        serializer = self.get_serializer(application)
        return Response({
            **serializer.data,
            'disbursed_to': disbursed_to,
        })