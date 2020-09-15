from rest_framework.permissions import IsAuthenticated

from hoom.common.auth import AuthorizingModelViewSet, ValidatedDataPermission
from preferences.models import ManagementFeeFormula
from preferences.serializers import ManagementFeeFormulaSerializer


class OwnsManagementFeeFormula(ValidatedDataPermission):

    def has_instance_permission(self, request, validated_data):
        if isinstance(validated_data, ManagementFeeFormula):
            return validated_data.user == request.user
        return validated_data['user'] == request.user


class ManagementFeeFormulaViewSet(AuthorizingModelViewSet):
    queryset = ManagementFeeFormula.objects.all()
    serializer_class = ManagementFeeFormulaSerializer
    permission_classes = [IsAuthenticated, OwnsManagementFeeFormula]
    pagination_class = None
