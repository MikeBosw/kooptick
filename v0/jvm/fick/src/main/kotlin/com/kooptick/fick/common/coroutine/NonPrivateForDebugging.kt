package com.kooptick.fick.common.coroutine

/** Private suspend functions in Kotlin cannot be debugged with the IntelliJ debugger. */
@Retention(AnnotationRetention.SOURCE)
@Target(AnnotationTarget.FUNCTION)
annotation class NonPrivateForDebugging {}