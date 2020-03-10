import uuid
from datetime import datetime

from django.contrib.auth import get_user_model
from django.db import models
from simple_history.models import HistoricalRecords

from bookings.models import Booking
from hoom.common import timestamps
from preferences.models import ManagementFeeFormula
from realties.models import Realty

INVOICE_DIRECTIONS = ['payout', 'charge']


class InvoiceClient(models.Model):
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(get_user_model(), on_delete=models.PROTECT)
    first_name = models.CharField(max_length=30, blank=True)
    last_name = models.CharField(max_length=150, blank=True)
    email = models.EmailField(blank=True)
    address = models.CharField(max_length=512, blank=True)
    phone_number = models.CharField(max_length=30, blank=True)
    realties = models.ManyToManyField(Realty, blank=True)
    management_fee_formula = models.ForeignKey(ManagementFeeFormula, on_delete=models.PROTECT, null=True)
    # can be 'payout' or 'charge'
    invoice_direction = models.CharField(max_length=16, null=False, blank=False, default='payout')


class Invoice(models.Model):
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(get_user_model(), on_delete=models.PROTECT)
    name = models.CharField(max_length=512, blank=True)
    client = models.ForeignKey(InvoiceClient, on_delete=models.PROTECT)
    bookings = models.ManyToManyField(Booking, blank=True)
    created = models.DateTimeField(null=False, default=timestamps.now_utc)
    # can be 'payout' or 'charge'
    direction = models.CharField(max_length=16, blank=True)


class CustomLineItem(models.Model):
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=512, null=False, blank=False)
    cents = models.IntegerField(null=False, default=0)
    timestamp = models.DateTimeField(null=True)
    invoice = models.ForeignKey(Invoice, on_delete=models.PROTECT)


class BookingLineItem(models.Model):
    """
    We need this because a booking's transaction details could change over time,
    but an invoice once saved should not be changed unless the user changes it.
    """
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=512, null=False, blank=False)
    cents = models.IntegerField(null=False, default=0)
    timestamp = models.DateTimeField(null=False, auto_now_add=True)
    invoice = models.ForeignKey(Invoice, on_delete=models.PROTECT)
    booking = models.ForeignKey(Booking, on_delete=models.PROTECT)
