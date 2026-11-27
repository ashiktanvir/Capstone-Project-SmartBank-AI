from rest_framework import serializers
from .models import LoanProduct, LoanApplication

class LoanProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = LoanProduct
        fields = '__all__'


class LoanApplicationSerializer(serializers.ModelSerializer):
    loan_product_name = serializers.ReadOnlyField(source='loan_product.name')

    class Meta:
        model = LoanApplication
        fields = [
            'id', 'application_number', 'loan_product', 'loan_product_name',
            'requested_amount', 'tenure_months', 'purpose', 'monthly_income',
            'employment_type', 'existing_obligations', 'status', 'remarks', 'created_at'
        ]
        read_only_fields = ['status', 'remarks', 'application_number', 'created_at']

    def create(self, validated_data):
        validated_data['customer'] = self.context['request'].user
        return super().create(validated_data)