from typing import List

from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated, BasePermission

from bookings.models import Booking
from hoom.common.auth import AuthorizingModelViewSet
from invoices.models import Invoice, CustomLineItem, InvoiceClient
from invoices.serializers import InvoiceSerializer, InvoiceClientSerializer, \
    CustomLineItemSerializer


class OwnsInvoice(BasePermission):

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class OwnsInvoiceClient(BasePermission):

    def has_object_permission(self, request, view, obj):
        return obj.user == request.user


class OwnsCustomLineItem(BasePermission):

    def has_object_permission(self, request, view, obj):
        return obj.invoice.user == request.user


class InvoiceViewSet(AuthorizingModelViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer
    permission_classes = [IsAuthenticated, OwnsInvoice]
    pagination_class = None

    def get_model(self) -> type:
        return Invoice

    def perform_create(self, serializer):
        # we have to write all this just because there's a many-to-many field.
        # really? the bookings already exist. we just need them related.
        bookings: List[Booking] = serializer.validated_data.get('bookings')
        for booking in bookings:
            if booking.realty.user != self.request.user:
                raise PermissionDenied()
        del serializer.validated_data['bookings']
        invoice: Invoice = super().perform_create(serializer)
        invoice.save()
        invoice.bookings.add(*[b.id for b in bookings])
        invoice.save()
        print('created', invoice, 'with bookings', bookings)


class CustomLineItemViewSet(AuthorizingModelViewSet):
    queryset = CustomLineItem.objects.all()
    serializer_class = CustomLineItemSerializer
    permission_classes = [IsAuthenticated, OwnsCustomLineItem]
    pagination_class = None

    def get_model(self) -> type:
        return CustomLineItem

    def filter_query_by_user(self, queryset):
        return queryset.filter(invoice__user=self.request.user)


class InvoiceClientViewSet(AuthorizingModelViewSet):
    queryset = InvoiceClient.objects.all()
    serializer_class = InvoiceClientSerializer
    permission_classes = [IsAuthenticated, OwnsInvoiceClient]
    pagination_class = None

    def get_model(self) -> type:
        return InvoiceClient
