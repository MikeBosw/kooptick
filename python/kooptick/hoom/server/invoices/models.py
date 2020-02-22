import uuid

from django.contrib.auth import get_user_model
from django.db import models
from simple_history.models import HistoricalRecords

from bookings.models import Booking


class InvoiceClient(models.Model):
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(get_user_model(), on_delete=models.PROTECT)
    first_name = models.CharField(max_length=30, blank=True)
    last_name = models.CharField(max_length=150, blank=True)
    email = models.EmailField(blank=True)
    address = models.CharField(max_length=512, blank=True)
    phone_number = models.CharField(max_length=30, blank=True)


class Invoice(models.Model):
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(get_user_model(), on_delete=models.PROTECT)
    name = models.CharField(max_length=512, blank=True)
    client = models.ForeignKey(InvoiceClient, on_delete=models.PROTECT)
    bookings = models.ManyToManyField(Booking, blank=True)


class CustomLineItem(models.Model):
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=512, null=False, blank=False)
    cents = models.IntegerField(null=False, default=0)
    timestamp = models.DateTimeField(null=True)
    invoice = models.ForeignKey(Invoice, on_delete=models.PROTECT)
