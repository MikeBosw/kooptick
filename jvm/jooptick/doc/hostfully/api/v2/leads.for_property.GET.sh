#!/usr/bin/env sh

http GET 'https://api.hostfully.com/v2/leads?propertyUid=0becbe67-6dc1-4230-920c-57224d8bf5cf&limit=100' X-HOSTFULLY-APIKEY:"${HOSTFULLY_API_KEY}"
