import uuid

from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from django.db import models


class User(AbstractUser):
    """ The user model. """

    # We inherit username, first name, last name, and email from AbstractUser.
    # Among other things.

    display_name = models.CharField(max_length=150, unique=True)
    phone_number = models.CharField(max_length=40, blank=True)
    gender = models.CharField(max_length=40,
                              choices=(
                                  ('unspecified', 'Not specified'),
                                  ('female', 'Female'),
                                  ('male', 'Male'),
                                  ('other', 'Non-binary / other'),
                              ),
                              default='unspecified')
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    def clean(self):
        super().clean()
        if self.username != self.email:
            raise ValidationError(
                'The username must be the same as the email address.')

    def __str__(self):
        return self.username
