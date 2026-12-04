package app.daneo.desktop

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.graphics.Color
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Seven persisted one-shot alarms. No exact-alarm permission or network. */
object ReminderScheduler {
    private const val CHANNEL = "daily-practice"
    fun prefs(context: Context) = context.getSharedPreferences("practice-reminders", Context.MODE_PRIVATE)
    private fun manager(context: Context) = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    private fun alarms(context: Context) = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    private fun pending(context: Context, id: Int) = PendingIntent.getBroadcast(
        context, id, Intent(context, ReminderReceiver::class.java).setAction("app.daneo.PRACTICE").putExtra("id", id),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
    )
    private fun channel(context: Context) {
        if (Build.VERSION.SDK_INT >= 26) manager(context).createNotificationChannel(
            NotificationChannel(CHANNEL, "Daily practice", NotificationManager.IMPORTANCE_DEFAULT)
        )
    }
    fun allowed(context: Context): Boolean {
        channel(context)
        return NotificationManagerCompat.from(context).areNotificationsEnabled() &&
            (Build.VERSION.SDK_INT < 26 || manager(context).getNotificationChannel(CHANNEL)?.importance != NotificationManager.IMPORTANCE_NONE)
    }
    private fun rows(context: Context) = JSONArray(prefs(context).getString("reminders", "[]"))
    private fun day() = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
    private fun practiced(context: Context, date: String) = prefs(context).getStringSet("practicedDays", emptySet())!!.contains(date)

    @Synchronized
    fun replace(context: Context, rows: JSONArray, preserveDue: Boolean = false) {
        // Inexact alarms may still be pending after their requested minute.
        // An app-open refresh must not cancel them merely because JS plans only
        // future dates. Only an answer, opt-out or time change cancels that day.
        val keepPending = mutableSetOf<Int>()
        if (preserveDue && prefs(context).getBoolean("enabled", false)) {
            val previous = this.rows(context)
            val nextIds = (0 until rows.length()).map { rows.getJSONObject(it).getInt("id") }.toSet()
            for (i in 0 until previous.length()) {
                val row = previous.getJSONObject(i)
                val id = row.getInt("id")
                if (id !in nextIds && row.getLong("at") <= System.currentTimeMillis() &&
                    row.getString("day") == day() && !practiced(context, day())) {
                    rows.put(row)
                    keepPending.add(id)
                }
            }
        }
        // Persist before arming; an update/reboot can always reconstruct alarms.
        prefs(context).edit().putString("reminders", rows.toString()).commit()
        for (id in 7600..7606) if (id !in keepPending) alarms(context).cancel(pending(context, id))
        if (practiced(context, day()) || !prefs(context).getBoolean("enabled", false)) manager(context).cancel(7600)
        restore(context)
    }

    @Synchronized
    fun restore(context: Context) {
        if (!prefs(context).getBoolean("enabled", false) || !allowed(context)) return
        val rows = rows(context)
        for (i in 0 until rows.length()) {
            val row = rows.getJSONObject(i)
            val at = row.getLong("at")
            // Never replay days missed while powered off or after the time passed.
            if (at > System.currentTimeMillis() && !practiced(context, row.getString("day"))) {
                alarms(context).setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pending(context, row.getInt("id")))
            }
        }
    }

    @Synchronized
    fun deliver(context: Context, id: Int) {
        // Read current native state on every broadcast, including stale alarms.
        if (!prefs(context).getBoolean("enabled", false)) {
            Log.i("DaneoReminders", "Skipped practice reminder: reminders disabled")
            return
        }
        val rows = rows(context)
        var delivery: JSONObject? = null
        val remaining = JSONArray()
        for (i in 0 until rows.length()) {
            val row = rows.getJSONObject(i)
            if (row.getInt("id") == id) delivery = row else remaining.put(row)
        }
        val row = delivery ?: return
        // Consume before posting so reboot/update cannot duplicate delivery.
        prefs(context).edit().putString("reminders", remaining.toString()).commit()
        if (!prefs(context).getBoolean("enabled", false) || !allowed(context) ||
            row.getString("day") != day() || practiced(context, day())) return
        val intent = Intent(context, MainActivity::class.java)
            .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            .putExtra("practiceReminder", true)
        val tap = PendingIntent.getActivity(context, 7600, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val notification = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_daneo)
            .setLargeIcon(BitmapFactory.decodeResource(context.resources, R.mipmap.ic_launcher_foreground))
            .setColor(Color.rgb(28, 91, 85))
            .setContentTitle("Time for Korean")
            .setContentText(row.getString("body"))
            .setStyle(NotificationCompat.BigTextStyle().bigText(row.getString("body")))
            .setContentIntent(tap).setAutoCancel(true).build()
        try { manager(context).notify(7600, notification) } catch (_: SecurityException) { /* Permission revoked between check and delivery. */ }
    }
}

class ReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action == "app.daneo.PRACTICE") ReminderScheduler.deliver(context, intent.getIntExtra("id", -1))
        else if (intent.action == Intent.ACTION_BOOT_COMPLETED || intent.action == Intent.ACTION_MY_PACKAGE_REPLACED) ReminderScheduler.restore(context)
    }
}
