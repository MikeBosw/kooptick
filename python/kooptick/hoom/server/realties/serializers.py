from rest_framework import serializers

from realties.models import Realty


class RealtySerializer(serializers.HyperlinkedModelSerializer):

    # TODO: confirm user cannot be changed
    def update(self, instance, validated_data):
        if 'user' in validated_data:
            if instance.user != validated_data['user']:
                raise serializers.ValidationError({
                    'user': 'You must not change this field.',
                })
        return super().update(instance, validated_data)

    class Meta:
        model = Realty
        fields = '__all__'
