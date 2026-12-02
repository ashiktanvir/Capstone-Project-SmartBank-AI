import re
from decimal import Decimal
from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, CustomerProfile
from banking.models import Account


class CustomerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerProfile
        fields = ['full_name', 'phone', 'occupation', 'monthly_income', 'address']


class UserSerializer(serializers.ModelSerializer):
    profile = CustomerProfileSerializer(required=False)
    full_name = serializers.CharField(source='profile.full_name', read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'is_staff', 'phone', 'full_name', 'profile']


class RegisterSerializer(serializers.ModelSerializer):
    MIN_DEPOSITS = {
        'SAVINGS': Decimal('500.00'),
        'CURRENT': Decimal('1000.00'),
    }

    password = serializers.CharField(write_only=True, min_length=8)
    full_name = serializers.CharField(write_only=True, required=True, min_length=2)
    phone = serializers.CharField(write_only=True, required=True)
    monthly_income = serializers.DecimalField(
        write_only=True, max_digits=12, decimal_places=2, required=True, min_value=0
    )
    account_type = serializers.ChoiceField(
        write_only=True,
        choices=[('SAVINGS', 'Savings Account'), ('CURRENT', 'Current Account')],
        default='SAVINGS',
    )
    initial_deposit = serializers.DecimalField(
        write_only=True, max_digits=12, decimal_places=2, required=True
    )

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'full_name',
            'phone',
            'monthly_income',
            'account_type',
            'initial_deposit',
        ]

    def validate_username(self, value):
        username = value.strip()
        if not re.match(r'^[a-zA-Z0-9_]{3,30}$', username):
            raise serializers.ValidationError(
                "Username must be 3–30 characters and contain only letters, numbers, or underscores."
            )
        if User.objects.filter(username__iexact=username).exists():
            raise serializers.ValidationError("This username is already taken.")
        return username

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return email

    def validate_phone(self, value):
        phone = value.strip()
        if not re.match(r'^(?:\+8801|01)[3-9]\d{8}$', phone):
            raise serializers.ValidationError(
                "Enter a valid Bangladeshi phone number (e.g., 01712345678 or +8801712345678)."
            )
        if CustomerProfile.objects.filter(phone=phone).exists() or User.objects.filter(phone=phone).exists():
            raise serializers.ValidationError("This phone number is already registered.")
        return phone

    def validate(self, attrs):
        account_type = attrs.get('account_type', 'SAVINGS')
        initial_deposit = attrs.get('initial_deposit', Decimal('0.00'))
        required_min = self.MIN_DEPOSITS[account_type]

        if initial_deposit < required_min:
            label = "Savings Account" if account_type == 'SAVINGS' else "Current Account"
            raise serializers.ValidationError({
                'initial_deposit': f"Minimum opening balance for a {label} is ৳{required_min:,.2f}."
            })
        return attrs

    def _send_welcome_email(self, user, profile, account):
        account_label = "Savings Account" if account.account_type == 'SAVINGS' else "Current Account"
        subject = f"Welcome to SmartBank AI — Your {account_label} is Active!"
        message = (
            f"Dear {profile.full_name},\n\n"
            f"Welcome to SmartBank AI! Your digital bank account has been successfully opened.\n\n"
            f"--- Customer & Account Summary ---\n"
            f"Full Name       : {profile.full_name}\n"
            f"Username        : {user.username}\n"
            f"Email           : {user.email}\n"
            f"Phone           : {profile.phone}\n"
            f"Monthly Income  : ৳{profile.monthly_income:,.2f}\n"
            f"Account Type    : {account_label}\n"
            f"Account Number  : {account.account_number}\n"
            f"Opening Balance : ৳{account.balance:,.2f}\n"
            f"----------------------------------\n\n"
            f"You can now log in to your dashboard using your email address to manage your account, "
            f"apply for loans, or consult our Gemini AI Loan Advisor.\n\n"
            f"Warm regards,\n"
            f"SmartBank AI Digital Onboarding Team"
        )
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=True,
        )

    @transaction.atomic
    def create(self, validated_data):
        full_name = validated_data.pop('full_name').strip()
        phone = validated_data.pop('phone').strip()
        monthly_income = validated_data.pop('monthly_income')
        account_type = validated_data.pop('account_type')
        initial_deposit = validated_data.pop('initial_deposit')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            phone=phone,
        )
        profile = CustomerProfile.objects.create(
            user=user,
            full_name=full_name,
            phone=phone,
            occupation='',
            monthly_income=monthly_income,
        )
        account = Account.objects.create(
            customer=user,
            account_type=account_type,
            balance=initial_deposit,
        )

        self._send_welcome_email(user, profile, account)
        return user


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'email'

    def validate(self, attrs):
        email = attrs.get('email', '').strip().lower()
        password = attrs.get('password', '')

        user = User.objects.filter(email__iexact=email).first()
        if not user or not user.check_password(password):
            raise serializers.ValidationError({'detail': 'Invalid email address or password.'})

        if not user.is_active:
            raise serializers.ValidationError({'detail': 'This account is inactive.'})

        refresh = self.get_token(user)
        return {
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }