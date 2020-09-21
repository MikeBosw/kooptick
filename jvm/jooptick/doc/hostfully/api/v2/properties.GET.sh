#!/usr/bin/env sh

http GET 'https://api.hostfully.com/v2/properties/?agencyUid=718c887f-d3f6-4022-9c8f-abcbbd4b1701&limit=1' X-HOSTFULLY-APIKEY:"${HOSTFULLY_API_KEY}"
