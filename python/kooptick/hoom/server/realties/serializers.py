from rest_framework import serializers

from realties.models import Realty


class RealtySerializer(serializers.HyperlinkedModelSerializer):

    class Meta:
        model = Realty
        fields = '__all__'
