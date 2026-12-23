package nl.docuapp.app

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Bundle
import android.view.KeyEvent
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast

class MainActivity : Activity() {
    private lateinit var web: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.allowFileAccess = true
        web.isFocusable = true
        web.isFocusableInTouchMode = true
        web.addJavascriptInterface(Bridge(this), "Android")
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val url = request.url.toString()
                if (url.startsWith("file:///android_asset/")) return false
                openUrl(url); return true
            }
        }
        setContentView(web)
        web.loadUrl("file:///android_asset/index.html")
        web.requestFocus()
    }

    fun openUrl(url: String) {
        try { startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url))) }
        catch (e: Exception) { Toast.makeText(this, "Kan deze link niet openen", Toast.LENGTH_LONG).show() }
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            web.evaluateJavascript("window.handleBack && window.handleBack()") { r ->
                if (r != "true") finish()
            }
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    class Bridge(private val act: MainActivity) {
        private val players = listOf(
            "com.teamsmart.videomanager.tv",
            "com.liskovsoft.smarttubetv.beta",
            "com.liskovsoft.smarttubetv",
            "com.google.android.youtube.tv",
            "com.google.android.youtube.googletv",
            "com.google.android.youtube"
        )

        private fun installed(ctx: Context, pkg: String): Boolean = try {
            ctx.packageManager.getPackageInfo(pkg, 0); true
        } catch (e: PackageManager.NameNotFoundException) { false }

        @JavascriptInterface
        fun play(id: String) = open("https://www.youtube.com/watch?v=$id")

        /** Speelt een hele YouTube-playlist af, beginnend bij video [id] (voor docuseries). */
        @JavascriptInterface
        fun playList(id: String, list: String) =
            open("https://www.youtube.com/watch?v=$id&list=" + Uri.encode(list))

        private fun open(url: String) {
            act.runOnUiThread {
                for (pkg in players) {
                    if (installed(act, pkg)) {
                        try {
                            act.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).setPackage(pkg)
                                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                            return@runOnUiThread
                        } catch (e: Exception) { }
                    }
                }
                act.openUrl(url)
            }
        }

        @JavascriptInterface
        fun player(): String {
            for (pkg in players) if (installed(act, pkg)) return pkg
            return ""
        }

        /** Taal van het Android-systeem (bijv. "nl" of "en"); de app toont Nederlands bij "nl", anders Engels. */
        @JavascriptInterface
        fun language(): String = java.util.Locale.getDefault().language

        @JavascriptInterface
        fun version(): String = try {
            act.packageManager.getPackageInfo(act.packageName, 0).versionName ?: ""
        } catch (e: Exception) { "" }
    }
}
