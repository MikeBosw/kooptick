package com.kooptick.fick.hostfully

class HostfullyHttpApiKeyException(detail: String):
        HostfullyHttpException("this API key was rejected", 403, detail)