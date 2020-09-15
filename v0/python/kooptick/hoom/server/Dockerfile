FROM python:3.7.4
ENV PYTHONUNBUFFERED 1
RUN mkdir /usr/src/app
WORKDIR /usr/src/app
COPY ./requirements.txt /usr/src/app/
RUN pip install --upgrade pip
RUN pip install -r requirements.txt
COPY . /usr/src/app/
ENTRYPOINT /usr/src/app/docker-entrypoint.sh
