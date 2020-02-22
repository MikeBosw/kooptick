from rest_framework.permissions import IsAuthenticated, BasePermission
from rest_framework.viewsets import ModelViewSet

from invoices.models import Invoice, CustomLineItem, InvoiceClient
from invoices.serializers import InvoiceSerializer


class OwnsInvoice(BasePermission):

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class OwnsInvoiceClient(BasePermission):

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class OwnsCustomLineItem(BasePermission):

    def has_object_permission(self, request, view, obj):
        return obj.invoice.user == request.user


class InvoiceViewSet(ModelViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated, OwnsInvoice]
    pagination_class = None


class CustomLineItemViewSet(ModelViewSet):
    queryset = CustomLineItem.objects.all()
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated, OwnsCustomLineItem]
    pagination_class = None


class InvoiceClientViewSet(ModelViewSet):
    queryset = InvoiceClient.objects.all()
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated, OwnsInvoiceClient]
    pagination_class = None
