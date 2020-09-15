from rest_framework import serializers

from preferences.models import ManagementFeeFormula


class ManagementFeeFormulaSerializer(serializers.ModelSerializer):

    def update(self, instance, validated_data):
        if 'user' in validated_data:
            if instance.user != validated_data['user']:
                raise serializers.ValidationError({
                    'user': 'You must not change this field.',
                })
        return super().update(instance, validated_data)

    class Meta:
        model = ManagementFeeFormula
        fields = '__all__'
