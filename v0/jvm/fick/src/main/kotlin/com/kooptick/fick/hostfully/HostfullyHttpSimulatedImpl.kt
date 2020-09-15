package com.kooptick.fick.hostfully

import com.google.common.base.Preconditions.checkState
import com.google.common.collect.ImmutableMap
import com.google.common.collect.Maps
import com.google.common.flogger.FluentLogger
import com.google.gson.Gson
import com.google.gson.JsonElement
import com.google.gson.JsonNull
import com.google.gson.JsonParser
import com.kooptick.fick.common.Env
import com.kooptick.fick.entity.HostfullyCredentials
import com.kooptick.fick.hostfully.HostfullyFlagz.FALL_BACK_TO_REAL_HTTP
import java.io.IOException
import java.nio.file.Files
import java.nio.file.Path
import java.nio.file.Paths
import java.util.concurrent.locks.ReentrantLock
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class HostfullyHttpSimulatedImpl @Inject private constructor(env: Env, val gson: Gson,
                                                             val realHttp: HostfullyHttpImpl) :
        HostfullyHttp {

    private val logger = FluentLogger.forEnclosingClass()
    private val recordingDir: Path
    @Volatile
    private var recordingByUri: ImmutableMap<String, JsonElement>? = null
    private val recordingByUriLock: ReentrantLock = ReentrantLock()

    init {
        if (env != Env.DEV && env != Env.TEST) {
            throw IllegalStateException("simulated Hostfully is not available in $env")
        }
        val flag = HostfullyFlagz.HOSTFULLY_RECORDING_DIR
        val recordingDirAsString = flag.get()
        checkState(recordingDirAsString.isNotEmpty(), "must specify %s", flag.name())
        this.recordingDir = Paths.get(recordingDirAsString)
    }

    private fun load() {
        if (recordingByUri != null) {
            return;
        }
        try {
            recordingByUriLock.lock()
            if (recordingByUri != null) {
                return
            }
            logger.atInfo().log("loading recorded Hostfully responses from disk")
            val fileNames = recordingDir.toFile().list { _, name ->
                name.endsWith(".json")
            }!!.toSortedSet()

            val recordingByUri = Maps.newHashMap<String, JsonElement>()
            fileNames.forEach { fileName ->
                val recording = JsonParser().parse(Files.readString(recordingDir.resolve(fileName)))
                if (recording == JsonNull.INSTANCE) {
                    return@forEach
                }
                recording.asJsonObject.let { r ->
                    recordingByUri.put(r.get("uri").asString, r.get("response"))
                }
            }
            this.recordingByUri = ImmutableMap.copyOf(recordingByUri)
        } finally {
            recordingByUriLock.unlock()
        }
    }

    override suspend fun get(uri: String, credentials: HostfullyCredentials, okStatuses: Set<Int>):
            JsonElement {
        load()
        if (!recordingByUri!!.contains(uri)) {
            if (!FALL_BACK_TO_REAL_HTTP.get()) {
                throw IOException("this URI fetch has not been recorded: $uri")
            }
            return realHttp.get(uri, credentials, okStatuses = okStatuses)
        }
        logger.atInfo().log("cached Hostfully HTTP GET: %s", uri)
        return recordingByUri!![uri]!!
    }
}