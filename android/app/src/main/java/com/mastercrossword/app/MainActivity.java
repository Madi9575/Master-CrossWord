package com.mastercrossword.app;

import android.os.Bundle;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import java.util.Locale;

public class MainActivity extends BridgeActivity {

    private static final long DOUBLE_BACK_EXIT_MS = 2000L;
    private long lastFallbackBackPressMs = 0L;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Intercept both the hardware/navigation Back button and Android 10-16 edge swipe-back gestures.
        // Delegates to the web app's hierarchical navigation stack; requires a double-back within 2s to exit.
        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                    if (webView == null) {
                        handleFallbackExit();
                        return;
                    }

                    webView.evaluateJavascript(
                        "(function(){try{if(typeof window.__mcwHandleBack==='function'){return window.__mcwHandleBack()?'handled':'exit';}}catch(e){}return 'fallback';})()",
                        new ValueCallback<String>() {
                            @Override
                            public void onReceiveValue(String result) {
                                if ("\"handled\"".equals(result)) {
                                    return;
                                }
                                if ("\"exit\"".equals(result)) {
                                    finish();
                                    return;
                                }
                                handleFallbackExit();
                            }
                        }
                    );
                }
            }
        );
    }

    private void handleFallbackExit() {
        long now = System.currentTimeMillis();
        if (now - lastFallbackBackPressMs <= DOUBLE_BACK_EXIT_MS) {
            finish();
        } else {
            lastFallbackBackPressMs = now;
            Toast.makeText(this, getFallbackExitMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private String getFallbackExitMessage() {
        String lang = Locale.getDefault().getLanguage();
        if ("fr".equals(lang)) {
            return "Appuyez \u00E0 nouveau sur retour pour quitter";
        }
        if ("es".equals(lang)) {
            return "Pulsa atr\u00E1s de nuevo para salir";
        }
        if ("it".equals(lang)) {
            return "Premi di nuovo indietro per uscire";
        }
        if ("de".equals(lang)) {
            return "Zum Beenden erneut Zur\u00FCck dr\u00FCcken";
        }
        return "Press back again to exit";
    }
}
