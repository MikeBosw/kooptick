import time
import uuid
from typing import List

from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from bookings.models import Booking
from bookings.serializers import BookingSerializer, BookingSerializerForFick
from realties.models import Realty
from users.util import FICK


class BookingViewSet(ModelViewSet):
    queryset = Booking.objects.all()
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_serializer_class(self):
        # TODO: this is too much info for end users.
        return BookingSerializerForFick

    def get_serializer(self, *args, **kwargs):
        # If an array is passed, set serializer to many. Enables bulk creation.
        if isinstance(kwargs.get('data', {}), list):
            kwargs['many'] = True
        return super().get_serializer(*args, **kwargs)

    def authorize(self, realty_ids: List[str]):
        realties = Realty.objects.filter(id__in=realty_ids).all()
        for realty in realties:
            if realty.user != self.request.user:
                raise PermissionDenied()

    def get_queryset(self):
        queryset = Booking.objects.filter(realty__user=self.request.user)
        realty_id = self.request.query_params.get('realty')
        if realty_id:
            queryset = queryset.filter(realty__id=realty_id)
        return queryset.order_by('realty', 'start_at')

    def create(self, request, *args, **kwargs):
        if isinstance(request.data, list):
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            return self.perform_bulk_create_or_update(serializer)
        return super().create(request, *args, **kwargs)

    def perform_bulk_create_or_update(self, serializer: BookingSerializer):
        begin = time.time()
        data = self.request.data
        self.authorize([item['realty'] for item in data if 'realty' in item])
        realties = Realty.objects.in_bulk([item['realty'] for item in data])
        for item in data:
            item['realty'] = realties[uuid.UUID(item['realty'])]
        to_create = [Booking(**(serializer.validate(item))) for item in data if 'id' not in item]
        to_update = [Booking(**(serializer.validate(item))) for item in data if 'id' in item]
        as_created = Booking.objects.bulk_create(to_create)
        Booking.objects.bulk_update(to_update,
                                    fields=[
                                        'realty', 'start_at', 'end_at', 'revenue', 'cleaning_fee',
                                        'vendor_id_hostfully', 'import_blob_hostfully'
                                    ])
        elapsed = time.time() - begin
        if len(as_created) > 0:
            print('created', len(as_created), 'bookings in', elapsed, 's')
        if len(to_update) > 0:
            print('updated', len(to_update), 'bookings in', elapsed, 's')
            print('example updated booking:', to_update[0])
        # this terrible hack is here simply because i couldn't be bothered
        # to figure out a nice way to include the id when serializing the
        # bulk-created bookings.
        return Response([{
            'id': b.id,
            'realty': b.realty.id,
            'start_at': b.start_at,
            'end_at': b.end_at,
            'revenue': b.revenue,
            'cleaning_fee': b.cleaning_fee,
            'vendor_id_hostfully': b.vendor_id_hostfully
        } for b in (as_created + to_update)],
                        status=status.HTTP_201_CREATED,
                        headers=self.get_success_headers(serializer.data))

    def perform_create(self, serializer: BookingSerializer):
        data = self.request.data
        if 'realty' in data:
            self.authorize([data['realty']])
        super().perform_create(serializer)

    def perform_update(self, serializer):
        data = self.request.data
        if 'realty' in data:
            self.authorize([data['realty']])
        super().perform_update(serializer)

    def perform_destroy(self, instance):
        if not self.request.user.is_superuser:
            if instance.user != self.request.user:
                return Response({"error": "Forbidden."}, status=status.HTTP_401_UNAUTHORIZED)
