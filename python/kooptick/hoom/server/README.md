To create an endpoint:

`docker-compose up`

`docker-compose exec web django-admin startapp endpointname`

Once a model has been created for your endpoint, to create migration scripts:

`docker-compose exec web bash -c 'python manage.py makemigrations'`

Similarly, to get a Django shell:

`docker-compose exec web bash -c 'python manage.py shell'`

To create an admin account:

`docker-compose exec web bash -c 'python manage.py createsuperuser'`

