from rest_framework import serializers

from bookings.models import Booking
from realties.models import Realty

PUBLIC_FIELDS = [
    'id',
    'realty',
    'start_at',
    'end_at',
    'revenue',
    'cleaning_fee',
]


class BookingSerializer(serializers.ModelSerializer):
    realty = serializers.PrimaryKeyRelatedField(queryset=Realty.objects.all())

    def update(self, instance, validated_data):
        if 'realty' in validated_data:
            if instance.realty != validated_data['realty']:
                raise serializers.ValidationError({
                    'realty': 'You must not change this field.',
                })

        return super().update(instance, validated_data)

    class Meta:
        model = Booking
        fields = PUBLIC_FIELDS


class BookingSerializerForFick(BookingSerializer):

    class Meta:
        model = Booking
        fields = PUBLIC_FIELDS + [
            'vendor_id_hostfully',
            'import_blob_hostfully',
        ]
