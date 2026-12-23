package app.fuzue.jogo;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * O Fuzuê em tela própria. Carrega a versão do site, para todos jogarem a mesma;
 * se o site não responder, usa a cópia que veio dentro do aplicativo.
 */
public class Jogo extends Activity {
  static final String SITE = "https://victorlemecosta.github.io/fuzue/";
  private static final int FOTO = 1;
  private static final Map<String, String> TIPOS = new HashMap<>();
  static {
    TIPOS.put("html", "text/html"); TIPOS.put("js", "text/javascript"); TIPOS.put("png", "image/png"); TIPOS.put("webmanifest", "application/manifest+json");
  }
  private WebView web;
  private volatile boolean copia;
  private boolean camera;
  private ValueCallback<Uri[]> espera;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    web = new WebView(this);
    web.setBackgroundColor(0xff7e4a29);
    setContentView(web);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setTextZoom(100);
    s.setUserAgentString(s.getUserAgentString() + " FuzueApp/1");
    web.addJavascriptInterface(new Ponte(), "FuzueApp");
    web.setWebViewClient(new Cliente());
    web.setWebChromeClient(new Tela());
    web.loadUrl(SITE + sala(getIntent()));
  }

  /** "#ABCD" quando o aplicativo foi aberto por um convite; senão, vazio. */
  private static String sala(Intent i) {
    Uri u = i == null ? null : i.getData();
    String c = u == null ? null : u.getLastPathSegment();
    return c != null && c.matches("[A-Za-z]{4}") ? "#" + c.toUpperCase(java.util.Locale.ROOT) : "";
  }

  @Override protected void onNewIntent(Intent i) {
    super.onNewIntent(i);
    String c = sala(i);
    if (!c.isEmpty()) web.evaluateJavascript("if(location.hash!=='" + c + "'){location.hash='" + c + "';location.reload()}", null);
  }

  @Override public void onBackPressed() {
    web.evaluateJavascript("typeof voltar==='function'&&voltar()", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
  }

  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

  private class Ponte {
    @JavascriptInterface public void envia(String texto) {
      Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto);
      runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
    }
  }

  private class Cliente extends WebViewClient {
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (r.getUrl().toString().startsWith(SITE)) return false;
      if ("https".equals(r.getUrl().getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { /* sem navegador */ }
      return true;
    }
    @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
      if (r.isForMainFrame() && !copia) { copia = true; String u = r.getUrl().toString(); v.post(() -> v.loadUrl(u)); }
    }
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
      String u = r.getUrl().toString();
      if (!copia || !u.startsWith(SITE)) return null;
      String p = r.getUrl().getPath().substring("/fuzue/".length());
      if (p.isEmpty()) p = "index.html";
      try {
        String t = TIPOS.get(p.substring(p.lastIndexOf('.') + 1));
        return new WebResourceResponse(t == null ? "application/octet-stream" : t, "utf-8", getAssets().open("jogo/" + p));
      } catch (IOException e) { return null; }
    }
  }

  private class Tela extends WebChromeClient {
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
      if (espera != null) espera.onReceiveValue(null);
      espera = cb;
      camera = p.isCaptureEnabled();
      try {
        if (camera) {
          Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, Foto.SELFIE)
              .putExtra("android.intent.extras.CAMERA_FACING", 1).putExtra("android.intent.extra.USE_FRONT_CAMERA", true)
              .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
          i.setClipData(ClipData.newRawUri(null, Foto.SELFIE));
          Foto.arquivo(Jogo.this).delete();
          try { startActivityForResult(i, FOTO); return true; } catch (ActivityNotFoundException e) { camera = false; }
        }
        startActivityForResult(p.createIntent(), FOTO);
      } catch (ActivityNotFoundException e) { espera = null; return false; }
      return true;
    }
  }

  @Override protected void onActivityResult(int q, int r, Intent d) {
    if (q != FOTO || espera == null) return;
    Uri[] u = null;
    if (r == RESULT_OK) u = camera ? (Foto.arquivo(this).length() > 0 ? new Uri[] {Foto.SELFIE} : null) : WebChromeClient.FileChooserParams.parseResult(r, d);
    espera.onReceiveValue(u);
    espera = null;
  }
}
