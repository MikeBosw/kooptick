import uuid

from django.contrib.auth import get_user_model
from django.db import models

# Do not reference anything in the realties app here. Most of the relationships
# will be one-to-many in the preference-to-realty direction, which means that,
# the way Django works, realty needs to reference preference.
from simple_history.models import HistoricalRecords


class ManagementFeeFormula(models.Model):
    """
    We need this because a booking's transaction details could change over time,
    but an invoice once saved should not be changed unless the user changes it.
    """
    history = HistoricalRecords()
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(get_user_model(), on_delete=models.PROTECT)
    percentage = models.DecimalField(default=20, null=False, decimal_places=20, max_digits=30)
