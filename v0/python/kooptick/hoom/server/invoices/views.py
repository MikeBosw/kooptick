from typing import List

from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from bookings.models import Booking
from hoom.common.auth import AuthorizingModelViewSet, ValidatedDataPermission
from invoices.models import Invoice, CustomLineItem, InvoiceClient, \
    BookingLineItem
from invoices.serializers import InvoiceSerializer, InvoiceClientSerializer, \
    CustomLineItemSerializer, BookingLineItemSerializer


class OwnsInvoice(ValidatedDataPermission):

    def has_instance_permission(self, request, validated_data):
        if isinstance(validated_data, Invoice):
            bookings = validated_data.bookings.all()
            user = validated_data.user
        else:
            bookings = validated_data['bookings']
            user = validated_data['user']
        booking_managers = [b.realty.user for b in bookings]
        manages_bookings = all([o == request.user for o in booking_managers])
        return user == request.user and manages_bookings


class OwnsInvoiceClient(ValidatedDataPermission):

    def has_instance_permission(self, request, validated_data):
        realty_managers = [r.user for r in validated_data['realties']]
        manages_realties = all([o == request.user for o in realty_managers])
        return validated_data['user'] == request.user and manages_realties


class OwnsCustomLineItem(ValidatedDataPermission):

    def has_instance_permission(self, request, validated_data):
        invoice = validated_data['invoice']
        return OwnsInvoice().has_instance_permission(request, invoice)


class OwnsBookingLineItem(ValidatedDataPermission):

    def has_instance_permission(self, request, validated_data):
        invoice = validated_data['invoice']
        return OwnsInvoice().has_instance_permission(request, invoice)


class InvoiceViewSet(AuthorizingModelViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated, OwnsInvoice]
    pagination_class = None


class CustomLineItemViewSet(AuthorizingModelViewSet):
    queryset = CustomLineItem.objects.all()
    serializer_class = CustomLineItemSerializer
    permission_classes = [IsAuthenticated, OwnsCustomLineItem]
    pagination_class = None

    def filter_query_by_user(self, queryset):
        return queryset.filter(invoice__user=self.request.user)


class BookingLineItemViewSet(AuthorizingModelViewSet):
    queryset = BookingLineItem.objects.all()
    serializer_class = BookingLineItemSerializer
    permission_classes = [IsAuthenticated, OwnsBookingLineItem]
    pagination_class = None

    def filter_query_by_user(self, queryset):
        return queryset.filter(invoice__user=self.request.user)


class InvoiceClientViewSet(AuthorizingModelViewSet):
    queryset = InvoiceClient.objects.all()
    serializer_class = InvoiceClientSerializer
    permission_classes = [IsAuthenticated, OwnsInvoiceClient]
    pagination_class = None

    def perform_destroy(self, instance: InvoiceClient):
        for invoice in Invoice.objects.filter(client_id=instance.id):
            BookingLineItem.objects.filter(invoice_id=invoice.id).delete()
            CustomLineItem.objects.filter(invoice_id=invoice.id).delete()
            invoice.delete()
        super().perform_destroy(instance)
