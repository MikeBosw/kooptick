#!/usr/bin/env sh

http GET 'https://api.hostfully.com/v2/agencies' X-HOSTFULLY-APIKEY:"${HOSTFULLY_API_KEY}"

