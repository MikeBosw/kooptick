#!/usr/bin/env sh

http GET 'https://api.orbirental.com/v1/properties/?agencyUid=718c887f-d3f6-4022-9c8f-abcbbd4b1701&limit=1' x-orbirental-apikey:$ORBIRENTAL_API_KEY
