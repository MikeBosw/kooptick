from typing import List

from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated, BasePermission

from bookings.models import Booking
from hoom.common.auth import AuthorizingModelViewSet
from invoices.models import Invoice, CustomLineItem, InvoiceClient, \
    BookingLineItem
from invoices.serializers import InvoiceSerializer, InvoiceClientSerializer, \
    CustomLineItemSerializer, BookingLineItemSerializer
from realties.models import Realty


class OwnsInvoice(BasePermission):

    def has_object_permission(self, request, view, obj: Invoice):
        return obj.user == request.user and all([b.realty.user == request.user for b in obj.bookings.all()])


class OwnsInvoiceClient(BasePermission):

    def has_object_permission(self, request, view, obj: InvoiceClient):
        return obj.user == request.user and all([r.user == request.user for r in obj.realties.all()])


class OwnsCustomLineItem(BasePermission):

    def has_object_permission(self, request, view, obj: CustomLineItem):
        return OwnsInvoice().has_object_permission(request, view, obj.invoice)


class OwnsBookingLineItem(BasePermission):

    def has_object_permission(self, request, view, obj: BookingLineItem):
        return OwnsInvoice().has_object_permission(request, view, obj.invoice)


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


class BookingLineItemViewSet(AuthorizingModelViewSet):
    queryset = BookingLineItem.objects.all()
    serializer_class = BookingLineItemSerializer
    permission_classes = [IsAuthenticated, OwnsBookingLineItem]
    pagination_class = None

    def get_model(self) -> type:
        return BookingLineItem

    def filter_query_by_user(self, queryset):
        return queryset.filter(invoice__user=self.request.user)


class InvoiceClientViewSet(AuthorizingModelViewSet):
    queryset = InvoiceClient.objects.all()
    serializer_class = InvoiceClientSerializer
    permission_classes = [IsAuthenticated, OwnsInvoiceClient]
    pagination_class = None

    def get_model(self) -> type:
        return InvoiceClient

    def perform_create(self, serializer):
        # we have to write all this just because there's a many-to-many field.
        # really? the realties already exist. we just need them related.
        realties: List[Realty] = serializer.validated_data.get('realties')
        for realty in realties:
            if realty.user != self.request.user:
                raise PermissionDenied()
        del serializer.validated_data['realties']
        client: InvoiceClient = super().perform_create(serializer)
        client.save()
        client.realties.add(*[b.id for b in realties])
        client.save()
        print('created', client, 'with realties', realties)
