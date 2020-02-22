from rest_framework import serializers

from invoices.models import Invoice, InvoiceClient, CustomLineItem


class InvoiceSerializer(serializers.ModelSerializer):

    def update(self, instance, validated_data):
        if 'user' in validated_data:
            if instance.user != validated_data['user']:
                raise serializers.ValidationError({
                    'user': 'You must not change this field.',
                })
        return super().update(instance, validated_data)

    class Meta:
        model = Invoice
        fields = '__all__'


class InvoiceClientSerializer(serializers.ModelSerializer):

    def update(self, instance, validated_data):
        if 'user' in validated_data:
            if instance.user != validated_data['user']:
                raise serializers.ValidationError({
                    'user': 'You must not change this field.',
                })
        return super().update(instance, validated_data)

    class Meta:
        model = InvoiceClient
        fields = '__all__'


class CustomLineItemSerializer(serializers.ModelSerializer):

    def update(self, instance, validated_data):
        if 'invoice' in validated_data:
            if instance.invoice != validated_data['invoice']:
                raise serializers.ValidationError({
                    'invoice': 'You must not change this field.',
                })
        return super().update(instance, validated_data)

    class Meta:
        model = CustomLineItem
        fields = '__all__'
