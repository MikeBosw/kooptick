from django.db import models

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """ The user model. """

    # We inherit username, first name, last name, and email from AbstractUser.
    # Among other things.

    phone_number = models.CharField(max_length=40, blank=True)
    gender = models.CharField(max_length=40,
                              choices=(
                                  ('unspecified', 'Not specified'),
                                  ('female', 'Female'),
                                  ('male', 'Male'),
                                  ('other', 'Non-binary / other'),
                              ),
                              default='unspecified')

    def __str__(self):
        return self.username

