import uuid

from django.contrib.auth import get_user_model
from django.db import models
from django.contrib.postgres import fields
from simple_history.models import HistoricalRecords


class Integration(models.Model):
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(get_user_model(), on_delete=models.PROTECT)
    vendor = models.TextField(blank=False, null=False)
    credentials = fields.JSONField(blank=False, null=False)
    created = models.DateTimeField(auto_now_add=True, blank=True)
    last_imported = models.DateTimeField(null=True)
    last_import_blob = fields.JSONField(null=True)
    last_failed = models.DateTimeField(null=True)
    last_failure = models.TextField(null=True)
    last_status = models.TextField(null=False, default='NOT_STARTED')

    class Meta:
        unique_together = (("vendor", "user"),)