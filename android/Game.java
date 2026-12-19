package com.aybad.hideme;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import java.io.IOException;

public final class Game extends Activity {
    private WebView view;
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        view = new WebView(this);
        view.setBackgroundColor(0xff12644a);
        WebSettings settings = view.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        view.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest request) {
                String url = request.getUrl().toString();
                if (url.startsWith("https://eghvpbtgdzexsgdzdqyd.supabase.co/auth/v1/") || url.startsWith("https://eghvpbtgdzexsgdzdqyd.supabase.co/rest/v1/rpc/hm_")) return null;
                if (url.startsWith(ORIGIN)) {
                    String file = url.substring(ORIGIN.length());
                    String type = file.endsWith(".js") ? "application/javascript" :
                        file.endsWith(".webp") ? "image/webp" :
                        file.endsWith(".css") ? "text/css" :
                        file.endsWith(".svg") ? "image/svg+xml" :
                        file.endsWith(".woff2") ? "font/woff2" : "text/html";
                    if (file.matches("(art/)?[A-Za-z0-9_-]+[.][a-z0-9]+")) {
                        try {
                            return new WebResourceResponse(type, type.equals("font/woff2") ? null : "UTF-8", getAssets().open(file));
                        } catch (IOException ignored) {}
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", null);
            }
        });
        setContentView(view);
        view.loadUrl(ORIGIN+"index.html");
    }
    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if(focused) getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION);
    }
    @Override protected void onPause() {view.onPause();super.onPause();}
    @Override protected void onResume() {super.onResume();view.onResume();}
    @Override protected void onDestroy() {view.destroy();super.onDestroy();}
}
