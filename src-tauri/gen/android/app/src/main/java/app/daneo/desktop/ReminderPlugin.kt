package app.daneo.desktop

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.os.Build
import android.webkit.WebView
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.Permission
import app.tauri.annotation.PermissionCallback
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import org.json.JSONArray

@InvokeArg
class ReminderConfig {
    var enabled: Boolean = false
    var time: String = "19:00"
    var asked: Boolean = false
}

@InvokeArg
class ReminderEntry {
    var id: Int = 0
    var at: Long = 0
    var day: String = ""
    var body: String = ""
}

@InvokeArg
class ReminderBatch {
    var reminders: List<ReminderEntry> = listOf()
    var practicedDays: List<String> = listOf()
}

@TauriPlugin(permissions = [Permission(strings = [Manifest.permission.POST_NOTIFICATIONS], alias = "notifications")])
class ReminderPlugin(private val activity: Activity) : Plugin(activity) {
    private var tapped = false
    private var view: WebView? = null
    override fun load(webView: WebView) {
        super.load(webView)
        view = webView
    }
    override fun onNewIntent(intent: Intent) {
        if (intent.getBooleanExtra("practiceReminder", false)) {
            tapped = true
            view?.post { view?.evaluateJavascript("window.dispatchEvent(new Event('daneo-reminder-tap'))", null) }
        }
    }

    private fun result(): JSObject {
        val prefs = ReminderScheduler.prefs(activity)
        val allowed = ReminderScheduler.allowed(activity)
        if (!allowed && prefs.getBoolean("enabled", false)) {
            prefs.edit().putBoolean("enabled", false).commit()
            ReminderScheduler.replace(activity, JSONArray())
        }
        val fromLaunch = activity.intent?.getBooleanExtra("practiceReminder", false) == true
        activity.intent?.removeExtra("practiceReminder")
        val result = JSObject()
        result.put("enabled", allowed && prefs.getBoolean("enabled", false))
        result.put("allowed", allowed)
        result.put("time", prefs.getString("time", "19:00"))
        result.put("asked", prefs.getBoolean("asked", false))
        result.put("tapped", tapped || fromLaunch)
        tapped = false
        return result
    }

    @Command
    fun status(invoke: Invoke) { invoke.resolve(result()) }

    @Command
    fun configure(invoke: Invoke) {
        val args = invoke.parseArgs(ReminderConfig::class.java)
        if (!Regex("([01]\\d|2[0-3]):[0-5]\\d").matches(args.time)) {
            invoke.reject("Invalid reminder time")
            return
        }
        val prefs = ReminderScheduler.prefs(activity)
        // A changed time must not leave the old alarm armed while JS refreshes.
        ReminderScheduler.replace(activity, JSONArray())
        prefs.edit().putString("time", args.time)
            .putBoolean("asked", prefs.getBoolean("asked", false) || args.asked)
            .putBoolean("enabled", args.enabled && ReminderScheduler.allowed(activity)).commit()
        if (args.enabled && Build.VERSION.SDK_INT >= 33 &&
            activity.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
            requestPermissionForAlias("notifications", invoke, "permissionResult")
        } else {
            invoke.resolve(result())
        }
    }

    @PermissionCallback
    private fun permissionResult(invoke: Invoke) {
        ReminderScheduler.prefs(activity).edit()
            .putBoolean("enabled", ReminderScheduler.allowed(activity)).commit()
        invoke.resolve(result())
    }

    @Command
    fun sync(invoke: Invoke) {
        try {
            val args = invoke.parseArgs(ReminderBatch::class.java)
            require(args.reminders.size <= 7)
            val rows = JSONArray()
            args.reminders.forEach {
                require(it.id in 7600..7606 && it.body.length <= 200)
                require(Regex("\\d{4}-\\d{2}-\\d{2}").matches(it.day))
                rows.put(org.json.JSONObject().put("id", it.id).put("at", it.at).put("day", it.day).put("body", it.body))
            }
            ReminderScheduler.prefs(activity).edit()
                .putStringSet("practicedDays", args.practicedDays.toSet()).commit()
            ReminderScheduler.replace(activity, rows, preserveDue = true)
            invoke.resolve(JSObject())
        } catch (error: Exception) {
            invoke.reject("Could not schedule reminders: ${error.message}")
        }
    }
}
