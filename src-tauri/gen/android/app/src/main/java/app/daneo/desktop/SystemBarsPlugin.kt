package app.daneo.desktop

import android.app.Activity
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.Plugin

@InvokeArg
class SystemThemeArgs { var dark: Boolean = false }

@TauriPlugin
class SystemBarsPlugin(private val activity: Activity) : Plugin(activity) {
  @Command
  fun setTheme(invoke: Invoke) {
    val args = invoke.parseArgs(SystemThemeArgs::class.java)
    activity.runOnUiThread {
      (activity as MainActivity).applySystemTheme(args.dark)
      invoke.resolve()
    }
  }
}
