#!/usr/bin/env bash
# Temporary lane proof before the native Daneo scaffold is available. Not app acceptance.
set -euo pipefail
out=$(realpath -m "${1:?output directory}")
mkdir -p "$out/classes" "$out/dex"
sdk=${ANDROID_HOME:?Set ANDROID_HOME}
build="$sdk/build-tools/36.0.0"
android="$sdk/platforms/android-36/android.jar"
cat > "$out/MainActivity.java" <<'JAVA'
package app.daneo.lanefixture;
public class MainActivity extends android.app.Activity {
  @Override public void onCreate(android.os.Bundle state) {
    super.onCreate(state);
    android.webkit.WebView.setWebContentsDebuggingEnabled(true);
    android.webkit.WebView view = new android.webkit.WebView(this);
    view.getSettings().setJavaScriptEnabled(true);
    setContentView(view);
    view.loadDataWithBaseURL("https://lane.invalid", "<html><head><meta name='viewport' content='width=device-width, initial-scale=1'><title>Android lane fixture</title></head><body><h1>Android lane fixture</h1><p>This is infrastructure proof, not Daneo acceptance.</p></body></html>", "text/html", "UTF-8", null);
  }
}
JAVA
cat > "$out/AndroidManifest.xml" <<'XML'
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="app.daneo.lanefixture">
  <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="35"/>
  <application android:debuggable="true" android:label="Lane fixture" android:theme="@android:style/Theme.Material.Light.NoActionBar">
    <activity android:name=".MainActivity" android:exported="true"><intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter></activity>
  </application>
</manifest>
XML
javac -source 8 -target 8 -classpath "$android" -d "$out/classes" "$out/MainActivity.java"
"$build/d8" --lib "$android" --output "$out/dex" "$out/classes/app/daneo/lanefixture/MainActivity.class"
"$build/aapt2" link -I "$android" --manifest "$out/AndroidManifest.xml" -o "$out/unaligned.apk"
jar uf "$out/unaligned.apk" -C "$out/dex" classes.dex
"$build/zipalign" -f 4 "$out/unaligned.apk" "$out/aligned.apk"
# Disposable conventional debug key only; never use for distributed app releases.
keytool -genkeypair -keystore "$out/debug.keystore" -storepass android -keypass android -alias androiddebugkey -dname 'CN=Android Debug' -keyalg RSA -validity 2 -noprompt
"$build/apksigner" sign --ks "$out/debug.keystore" --ks-pass pass:android --out "$out/lane-fixture.apk" "$out/aligned.apk"
