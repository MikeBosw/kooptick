from typing import List

from rest_framework import serializers

from bookings.models import Booking
from invoices.models import Invoice, InvoiceClient, CustomLineItem, \
    BookingLineItem, INVOICE_DIRECTIONS as DIRECTIONS


class InvoiceSerializer(serializers.ModelSerializer):

    def update(self, instance, validated_data):
        if 'user' in validated_data:
            if instance.user != validated_data['user']:
                raise serializers.ValidationError({
                    'user': 'You must not change this field.',
                })
        return super().update(instance, validated_data)

    def validate(self, attrs):
        if 'bookings' not in attrs:
            return super().validate(attrs)
        if 'client' not in attrs:
            raise serializers.ValidationError({'client': 'You must specify this field.'})
        if 'direction' in attrs and attrs['direction'] not in DIRECTIONS:
            raise serializers.ValidationError({'direction': 'Expected "payout" or "charge" for this field.'})
        bookings: List[Booking] = attrs['bookings']
        client: InvoiceClient = attrs['client']
        client_realties = client.realties.all()
        bookings_ok = [b for b in bookings if b.realty in client_realties]
        bookings_no = [b for b in bookings if b.realty not in client_realties]
        if bookings_no:
            print('stripped bookings {bookings} from invoice {invoice} because '
                  'realties {realties} do not belong to client {client}'.format(
                      bookings=[b.id for b in bookings_no],
                      invoice=attrs.get('id', '[new]'),
                      realties=[b.realty.id for b in bookings_no],
                      client=client.id,
                  ))
        attrs['bookings'] = bookings_ok
        return super().validate(attrs)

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

    def validate(self, attrs):
        if 'direction' in attrs and attrs['direction'] not in DIRECTIONS:
            raise serializers.ValidationError({'direction': 'Expected "payout" or "charge" for this field.'})
        return super().validate(attrs)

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


class BookingLineItemSerializer(serializers.ModelSerializer):

    def update(self, instance, validated_data):
        if 'invoice' in validated_data:
            if instance.invoice != validated_data['invoice']:
                raise serializers.ValidationError({
                    'invoice': 'You must not change this field.',
                })
        return super().update(instance, validated_data)

    class Meta:
        model = BookingLineItem
        fields = '__all__'
