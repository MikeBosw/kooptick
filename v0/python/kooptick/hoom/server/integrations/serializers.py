from rest_framework import serializers

from integrations.models import Integration


class IntegrationSerializer(serializers.ModelSerializer):

    @staticmethod
    def authorize(validated_data):
        if 'requester' in validated_data:
            if validated_data['requester'] != validated_data['user']:
                if not validated_data['requester'].is_superuser:
                    raise serializers.ValidationError({'user': 'You can only add realties for yourself.'})
        del validated_data['requester']

    def create(self, validated_data):
        self.authorize(validated_data)

        return super().create(validated_data)

    def update(self, instance, validated_data):
        self.authorize(validated_data)
        if 'user' in validated_data:
            if instance.user != validated_data['user']:
                raise serializers.ValidationError({
                    'user': 'You must not change this field.',
                })
        if 'created' in validated_data:
            if instance.created != validated_data['created']:
                raise serializers.ValidationError({
                    'created': 'You must not change this field.',
                })
        return super().update(instance, validated_data)

    class Meta:
        model = Integration
        fields = '__all__'
