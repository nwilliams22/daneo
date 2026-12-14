package app.daneo.desktop

import android.app.Activity
import android.content.Intent
import android.os.Handler
import android.provider.OpenableColumns
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.util.Log
import androidx.activity.result.ActivityResult
import androidx.appcompat.app.AppCompatActivity
import app.tauri.annotation.ActivityCallback
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import org.json.JSONArray
import org.json.JSONObject
import java.util.Locale

@InvokeArg
class SpeechArgs { var text: String = ""; var rate: Float = 1f; var voice: String? = null }
@InvokeArg
class VoiceArgs { var voice: String? = null }
@InvokeArg
class SfxLogArgs { var line: String = "" }
@InvokeArg
class BackupArgs { var text: String = ""; var filename: String = "daneo-backup.json" }

@TauriPlugin
class NativePlugin(private val activity: Activity) : Plugin(activity) {
    private val main = Handler(Looper.getMainLooper())
    private var engine: TextToSpeech? = null
    private var initialized = false
    private var initAttempt = 0L
    private val waiting = mutableListOf<Invoke>()
    private var speaking: Invoke? = null
    private var utterance = 0L

    /** The learner's pick from Settings (BAD-843); null means "best installed". */
    private var preferredVoice: String? = null

    // Installed Korean voices, best first: offline before network, then the
    // engine's own quality rating, then lower latency. Before BAD-843 the first
    // offline voice won, whatever its quality.
    // Google TTS also lists "ko-KR-language", an alias of whichever voice is
    // its default; it is hidden when real voices exist so the picker has no
    // duplicate entry.
    private fun koreanVoices(): List<android.speech.tts.Voice> {
        val installed = engine?.voices.orEmpty().filter {
            it.locale.language == "ko" &&
                !it.features.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)
        }
        val real = installed.filterNot { it.name.endsWith("-language") }.ifEmpty { installed }
        return real.sortedWith(compareBy({ it.isNetworkConnectionRequired }, { -it.quality }, { it.latency }, { it.name }))
    }

    private fun status(): JSObject {
        check(initialized) { "Android speech is not initialized" }
        val voices = koreanVoices()
        // A picked voice that is gone (uninstalled, renamed) falls back to the best one.
        val korean = voices.firstOrNull { it.name == preferredVoice } ?: voices.firstOrNull()
        val ready = korean != null && (engine?.voice?.name == korean.name || engine?.setVoice(korean) == TextToSpeech.SUCCESS)
        Log.i("DaneoTTS", "ko-KR available=$ready voice=${if (ready) korean?.name else null} preferred=$preferredVoice")
        val list = JSONArray()
        voices.forEach {
            list.put(JSONObject().put("name", it.name).put("quality", it.quality)
                .put("network", it.isNetworkConnectionRequired))
        }
        return JSObject().put("status", if (ready) "ready" else "no-voice")
            .put("voiceName", if (ready) engine?.voice?.name else JSONObject.NULL)
            .put("voices", list) as JSObject
    }

    @Command
    fun ttsStatus(invoke: Invoke) {
        val voice = runCatching { invoke.parseArgs(VoiceArgs::class.java).voice }.getOrNull()
        main.post {
            preferredVoice = voice?.takeIf { it.isNotBlank() }
            if (engine != null && initialized && waiting.isEmpty()) { invoke.resolve(status()); return@post }
            waiting.add(invoke)
            if (engine != null) return@post
            val attempt = ++initAttempt
            engine = TextToSpeech(activity.applicationContext) { result ->
                main.post initResult@{
                    if (attempt != initAttempt) return@initResult
                    initialized = result == TextToSpeech.SUCCESS
                    Log.i("DaneoTTS", "init success=$initialized")
                    engine?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                        override fun onStart(id: String) { Log.i("DaneoTTS", "Korean utterance started id=$id") }
                        override fun onDone(id: String) { finish(id, null) }
                        @Deprecated("Android compatibility callback")
                        override fun onError(id: String) { finish(id, "Korean speech failed. Check Android voice data.") }
                        override fun onError(id: String, code: Int) { finish(id, "Korean speech failed (code $code). Check Android voice data.") }
                        override fun onStop(id: String, interrupted: Boolean) { finish(id, null) }
                    })
                    if (initialized) resolveVoices(attempt, 20)
                    else {
                        waiting.toList().forEach { it.reject("Android speech initialization failed") }
                        waiting.clear()
                        engine?.shutdown(); engine = null
                    }
                }
            }
            main.postDelayed({
                if (attempt == initAttempt && !initialized && waiting.isNotEmpty()) {
                    initAttempt++
                    waiting.toList().forEach { it.reject("Android speech initialization timed out") }
                    waiting.clear()
                    engine?.shutdown(); engine = null; initialized = false
                }
            }, 10000)
        }
    }

    // Some engines finish binding before their installed voice catalog is ready.
    // Keep callers pending briefly instead of caching that transient empty list.
    private fun resolveVoices(attempt: Long, retries: Int) {
        if (attempt != initAttempt) return
        val result = status()
        if (result.getString("status") != "ready" && retries > 0) {
            main.postDelayed({ resolveVoices(attempt, retries - 1) }, 250)
            return
        }
        waiting.toList().forEach { it.resolve(result) }
        waiting.clear()
    }

    private fun finish(id: String, error: String?) { main.post {
        if (id != utterance.toString()) return@post
        val call = speaking ?: return@post
        speaking = null
        if (error == null) { Log.i("DaneoTTS", "Korean utterance finished id=$id"); call.resolve() }
        else { Log.w("DaneoTTS", error); call.reject(error) }
    } }

    @Command
    fun speak(invoke: Invoke) { main.post {
        val args = invoke.parseArgs(SpeechArgs::class.java)
        if (!initialized) { invoke.reject("Android speech is not initialized"); return@post }
        preferredVoice = args.voice?.takeIf { it.isNotBlank() }
        if (status().getString("status") != "ready") { invoke.reject("No Korean voice installed"); return@post }
        if (args.text.isBlank() || args.text.length > TextToSpeech.getMaxSpeechInputLength() || !args.rate.isFinite()) {
            invoke.reject("Invalid speech text or rate"); return@post
        }
        speaking?.resolve(); speaking = null
        engine?.stop()
        utterance++
        val id = utterance.toString()
        speaking = invoke
        engine?.setSpeechRate(args.rate.coerceIn(0.1f, 3f))
        Log.i("DaneoTTS", "speak locale=ko-KR chars=${args.text.length} id=$id")
        if (engine?.speak(args.text, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) {
            finish(id, "Android could not start Korean speech")
        }
        main.postDelayed({ finish(id, "Korean speech timed out. Check Android voice data.") }, 60000)
    } }

    @Command
    fun sfxLog(invoke: Invoke) {
        val line = invoke.parseArgs(SfxLogArgs::class.java).line.take(300)
        Log.i("DaneoSFX", line)
        invoke.resolve()
    }

    @Command
    fun stop(invoke: Invoke) { main.post {
        engine?.stop(); speaking?.resolve(); speaking = null; invoke.resolve()
    } }

    @Command
    fun installVoice(invoke: Invoke) { main.post {
        try {
            activity.startActivity(Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA).apply {
                engine?.defaultEngine?.let { setPackage(it) }
            })
            invoke.resolve()
        } catch (e: Exception) { invoke.reject("Could not open Android voice installer") }
    } }

    @Command
    fun exportBackup(invoke: Invoke) {
        try {
            val args = invoke.parseArgs(BackupArgs::class.java)
            val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                addCategory(Intent.CATEGORY_OPENABLE)
                type = "application/json"
                putExtra(Intent.EXTRA_TITLE, args.filename)
            }
            startActivityForResult(invoke, intent, "backupResult")
        } catch (e: Exception) { invoke.reject("Could not open backup picker: ${e.message}") }
    }

    @ActivityCallback
    fun backupResult(invoke: Invoke, result: ActivityResult) {
        if (result.resultCode == Activity.RESULT_CANCELED) {
            invoke.resolve(JSObject().put("path", JSONObject.NULL) as JSObject); return
        }
        val uri = result.data?.data
        if (result.resultCode != Activity.RESULT_OK || uri == null) { invoke.reject("No backup destination returned"); return }
        // ContentResolver is required: SAF returns content://, not a filesystem path.
        Thread {
            try {
                val args = invoke.parseArgs(BackupArgs::class.java)
                val stream = activity.contentResolver.openOutputStream(uri, "wt") ?: error("Destination is not writable")
                stream.use { it.write(args.text.toByteArray(Charsets.UTF_8)); it.flush() }
                val displayName = runCatching {
                    activity.contentResolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME), null, null, null)?.use {
                        if (it.moveToFirst()) it.getString(0) else null
                    }
                }.getOrNull() ?: args.filename
                invoke.resolve(JSObject().put("path", displayName) as JSObject)
            } catch (e: Exception) { invoke.reject("Could not save backup: ${e.message}") }
        }.start()
    }

    override fun onStop(activity: AppCompatActivity) { engine?.stop(); speaking?.resolve(); speaking = null }
    override fun onDestroy(activity: AppCompatActivity) {
        initAttempt++
        engine?.shutdown(); engine = null; initialized = false
        waiting.forEach { it.reject("App closed") }; waiting.clear()
        speaking?.resolve(); speaking = null
        main.removeCallbacksAndMessages(null)
    }
}
