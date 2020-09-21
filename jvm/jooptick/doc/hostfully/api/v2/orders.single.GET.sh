#!/usr/bin/env sh

http GET 'https://api.hostfully.com/v2/orders/4f38febf-4755-4e57-9806-a17e9cd74092' X-HOSTFULLY-APIKEY:"${HOSTFULLY_API_KEY}"
