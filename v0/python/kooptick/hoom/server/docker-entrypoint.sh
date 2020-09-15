#!/bin/bash

echo "Applying database migrations"
python manage.py migrate || exit 1

if [ ! -z "${DEBUG}" ] ; then
  echo "Collecting static files"
  python manage.py collectstatic --noinput
fi

echo "Starting server"
python manage.py runserver 0.0.0.0:8080

