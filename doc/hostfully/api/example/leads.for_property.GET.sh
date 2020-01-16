#!/usr/bin/env sh

http -v GET 'https://api.orbirental.com/v1/leads/?propertyUid=0becbe67-6dc1-4230-920c-57224d8bf5cf&limit=100' x-orbirental-apikey:$ORBIRENTAL_API_KEY
