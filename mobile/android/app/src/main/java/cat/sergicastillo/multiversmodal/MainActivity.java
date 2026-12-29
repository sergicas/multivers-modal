package cat.sergicastillo.multiversmodal;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.IOException;

/** La mateixa web que porta l'app d'iPhone, dins d'una sola pantalla. */
public class MainActivity extends Activity {
    // Adreça fictícia que Android reserva per a fitxers de dins de l'app. No surt res a internet.
    // No la canviïs mai: el progrés desat hi va lligat.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/www/index.html";

    // Torna a l'inici si s'és en una altra secció; diu «false» quan ja s'hi és.
    private static final String GO_HOME =
            "(function(){var h=document.querySelector('[data-tab=home]');"
            + "if(h&&!h.classList.contains('active')){h.click();return true}return false})()";

    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        int background = Color.rgb(244, 247, 255);

        web = new WebView(this);
        web.setBackgroundColor(background);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setTextZoom(100); // la mida de la lletra es tria amb el botó «Aa» de l'app
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new AssetClient());

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(background);
        root.addView(web);
        // Des d'Android 15 l'app ocupa tota la pantalla: cal deixar lloc a les barres del sistema.
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(root);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }

        if (state == null || web.restoreState(state) == null) web.loadUrl(START);
    }

    private void back() {
        web.evaluateJavascript(GO_HOME, moved -> {
            if (!"true".equals(moved)) finish();
        });
    }

    // Android 12 i anteriors
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        back();
    }

    @Override
    protected void onSaveInstanceState(Bundle state) {
        super.onSaveInstanceState(state);
        web.saveState(state);
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private final class AssetClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            String path = request.getUrl().getPath();
            if (HOST.equals(request.getUrl().getHost()) && path != null && path.startsWith("/www/")) {
                try {
                    return new WebResourceResponse(mime(path), "UTF-8", getAssets().open(path.substring(1)));
                } catch (IOException missing) {
                    // cau a la resposta buida
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not found", null,
                    new ByteArrayInputStream(new byte[0]));
        }

        // L'app no té cap enllaç cap enfora; si mai n'hi hagués un, no s'obre des d'aquí.
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return !HOST.equals(request.getUrl().getHost());
        }

        private String mime(String path) {
            if (path.endsWith(".html")) return "text/html";
            if (path.endsWith(".js")) return "text/javascript";
            if (path.endsWith(".css")) return "text/css";
            if (path.endsWith(".webp")) return "image/webp";
            if (path.endsWith(".png")) return "image/png";
            if (path.endsWith(".woff2")) return "font/woff2";
            return "text/plain";
        }
    }
}
