from django.contrib.auth import get_user_model
from django.db import models
from simple_history.models import HistoricalRecords


class Realty(models.Model):
    name = models.CharField(max_length=512, blank=True)
    address = models.CharField(max_length=512, blank=True)
    user = models.ForeignKey(
        get_user_model(),
        on_delete=models.PROTECT
    )
    history = HistoricalRecords()

    class Meta:
        unique_together = (("name", "user"),)
