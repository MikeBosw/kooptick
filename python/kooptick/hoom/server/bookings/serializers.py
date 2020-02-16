from rest_framework import serializers

from bookings.models import Booking
from realties.models import Realty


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
        fields = [
            'id',
            'realty',
            'start_at',
            'end_at',
            'revenue',
            'cleaning_fee',
            'vendor_id_hostfully',
        ]
