#!/usr/bin/env sh

http GET 'https://api.hostfully.com/v2/owners?propertyUid=ba877536-b5f1-40e0-af9d-ca47ebdfa722' X-HOSTFULLY-APIKEY:"${HOSTFULLY_API_KEY}"
