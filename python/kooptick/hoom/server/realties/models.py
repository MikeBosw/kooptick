import uuid

from django.contrib.auth import get_user_model
from django.db import models
from simple_history.models import HistoricalRecords

from preferences.models import ManagementFeeFormula


class Realty(models.Model):
    history = HistoricalRecords()
    name = models.CharField(max_length=512, blank=True)
    address = models.CharField(max_length=512, blank=True)
    user = models.ForeignKey(get_user_model(), on_delete=models.PROTECT)
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    vendor_id_hostfully = models.TextField(blank=True, null=True)
    last_booking_import = models.DateTimeField(null=True)
    management_fee_formula = models.ForeignKey(ManagementFeeFormula, on_delete=models.PROTECT, null=True)

    class Meta:
        unique_together = (("name", "user"),)
