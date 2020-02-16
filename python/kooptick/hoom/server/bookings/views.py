import time
import uuid
from typing import List

from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from bookings.models import Booking
from bookings.serializers import BookingSerializer
from realties.models import Realty


class BookingViewSet(ModelViewSet):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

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

    def get_serializer(self, *args, **kwargs):
        # If an array is passed, set serializer to many. Enables bulk creation.
        if isinstance(kwargs.get('data', {}), list):
            kwargs['many'] = True
        return super().get_serializer(*args, **kwargs)

    def create(self, request, *args, **kwargs):
        if isinstance(request.data, list):
            serializer = self.get_serializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            return self.perform_create(serializer)
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer: BookingSerializer):
        begin = time.time()
        data = self.request.data
        if isinstance(data, list):
            self.authorize([item['realty'] for item in data if 'realty' in item])
        else:
            if 'realty' in data:
                self.authorize([data['realty']])
        if isinstance(data, list):
            realties = Realty.objects.in_bulk([item['realty'] for item in data])
            for item in data:
                item['realty'] = realties[uuid.UUID(item['realty'])]
            bookings = [Booking(**(serializer.validate(item))) for item in data]
            as_created = Booking.objects.bulk_create(bookings)
            print('created', len(bookings), 'bookings in', time.time() - begin, 'seconds')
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
            } for b in as_created],
                            status=status.HTTP_201_CREATED,
                            headers=self.get_success_headers(serializer.data))
        else:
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
