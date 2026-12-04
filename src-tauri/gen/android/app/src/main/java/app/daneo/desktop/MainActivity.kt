package app.daneo.desktop

import android.graphics.Color
import android.os.Bundle
import android.view.View
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : TauriActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    // Keep the WebView below the real status bar/cutout, including while it
    // scrolls. CSS env(safe-area-inset-top) can be zero in Android WebView.
    val content = findViewById<View>(android.R.id.content)
    ViewCompat.setOnApplyWindowInsetsListener(content) { view, insets ->
      val safe = insets.getInsets(WindowInsetsCompat.Type.statusBars() or WindowInsetsCompat.Type.displayCutout())
      view.setPadding(safe.left, safe.top, safe.right, 0)
      insets
    }
    ViewCompat.requestApplyInsets(content)
    applySystemTheme(false)
  }

  fun applySystemTheme(dark: Boolean) {
    val color = Color.parseColor(if (dark) "#131210" else "#FBF9F4")
    window.decorView.setBackgroundColor(color)
    findViewById<View>(android.R.id.content).setBackgroundColor(color)
    WindowInsetsControllerCompat(window, window.decorView).apply {
      isAppearanceLightStatusBars = !dark
      isAppearanceLightNavigationBars = !dark
    }
  }
}
