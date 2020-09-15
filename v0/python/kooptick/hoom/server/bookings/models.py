import uuid

from django.contrib.postgres import fields
from django.db import models
from realties.models import Realty
from simple_history.models import HistoricalRecords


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
    vendor_id_hostfully = models.TextField(blank=True, null=True)
    import_blob_hostfully = fields.JSONField(blank=False, null=True)
