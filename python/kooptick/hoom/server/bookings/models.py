import uuid

from django.db import models
# Create your models here.
from simple_history.models import HistoricalRecords

from realties.models import Realty


class Booking(models.Model):
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    realty = models.ForeignKey(
        Realty,
        on_delete=models.PROTECT,
        editable=False,
        blank=False,
    )
    start_at = models.DateTimeField()
    end_at = models.DateTimeField()
    revenue = models.DecimalField(blank=True, null=True, decimal_places=2, max_digits=15)
    cleaning_fee = models.DecimalField(blank=True, null=True, decimal_places=2, max_digits=15)
    vendor_id_hostfully = models.TextField(blank=True, unique=True)
