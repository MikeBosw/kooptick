package com.kooptick.fick.hostfully

import java.io.IOException

open class HostfullyHttpException(override val message: String, val status: Int, val text: String): IOException()