package com.verdantknight.game;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String APP_HOST = "appassets.androidplatform.net";
    private static final String APP_ORIGIN = "https://" + APP_HOST;
    private static final String FOCUS_CHANNEL_ID = "focus_grove";
    private static final int FOCUS_NOTIF_ID = 301;
    private static final int REQ_FILE_CHOOSER = 1001;
    private static final int REQ_CAMERA_PERM = 1002;
    private static final int REQ_WEB_CAM_PERM = 1003;
    private static final int REQ_NOTIF_PERM = 1004;

    private WebView webView;
    private ValueCallback<Uri[]> pendingFileCallback;
    private WebChromeClient.FileChooserParams pendingChooserParams;
    private PermissionRequest pendingWebPermission;
    private Uri pendingCameraUri;
    private final Handler focusHandler = new Handler(Looper.getMainLooper());
    private Runnable pendingFocusNotifRunnable;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        ensureNotificationChannel();

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setAllowFileAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        webView.addJavascriptInterface(new VerdantBridge(), "VerdantAndroid");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url == null || !APP_HOST.equalsIgnoreCase(url.getHost())) {
                    return null;
                }
                String rel = url.getPath();
                if (rel == null || rel.isEmpty() || "/".equals(rel)) {
                    rel = "index.html";
                } else if (rel.startsWith("/")) {
                    rel = rel.substring(1);
                }
                if (rel.contains("..")) {
                    return null;
                }
                try {
                    InputStream stream = getAssets().open("www/" + rel);
                    String mime = mimeForPath(rel);
                    String encoding = isTextMime(mime) ? "UTF-8" : null;
                    Map<String, String> headers = new HashMap<>();
                    headers.put("Access-Control-Allow-Origin", APP_ORIGIN);
                    headers.put("Cache-Control", "no-cache");
                    return new WebResourceResponse(mime, encoding, 200, "OK", headers, stream);
                } catch (IOException e) {
                    return null;
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url == null) return false;
                if (APP_HOST.equalsIgnoreCase(url.getHost())) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, url));
                } catch (Exception ignored) {
                }
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        if (request == null) return;
                        String[] resources = request.getResources();
                        boolean asksVideo = false;
                        if (resources != null) {
                            for (String res : resources) {
                                if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(res)) {
                                    asksVideo = true;
                                    break;
                                }
                            }
                        }
                        if (!asksVideo) {
                            request.deny();
                            return;
                        }
                        if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                            request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                        } else {
                            pendingWebPermission = request;
                            requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_WEB_CAM_PERM);
                        }
                    }
                });
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
                if (pendingFileCallback != null) {
                    pendingFileCallback.onReceiveValue(null);
                }
                pendingFileCallback = filePathCallback;
                pendingChooserParams = fileChooserParams;

                boolean wantsImage = acceptsImages(fileChooserParams);
                if (wantsImage && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, REQ_CAMERA_PERM);
                    return true;
                }
                launchFileOrCameraChooser(wantsImage, fileChooserParams);
                return true;
            }
        });

        webView.setDownloadListener(new DownloadListener() {
            @Override
            public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimetype, long contentLength) {
                if (url != null && url.startsWith("data:")) {
                    saveDataUrlToDownloads(url, mimetype);
                } else if (url != null) {
                    try {
                        startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                    } catch (Exception ignored) {
                    }
                }
            }
        });

        setContentView(webView);
        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(APP_ORIGIN + "/index.html");
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) {
            webView.evaluateJavascript("window.dispatchEvent(new CustomEvent('vk-app-backgrounded'))", null);
        }
    }

    @Override
    protected void onDestroy() {
        focusHandler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }

    private void ensureNotificationChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm != null) {
                NotificationChannel ch = new NotificationChannel(
                        FOCUS_CHANNEL_ID,
                        "Focus Grove Saplings",
                        NotificationManager.IMPORTANCE_DEFAULT
                );
                ch.setDescription("Alerts when your planted Focus Grove sapling is ready to harvest.");
                nm.createNotificationChannel(ch);
            }
        }
    }

    private void showFocusReadyNotification(String title, String body) {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            return;
        }
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Intent openIntent = new Intent(this, MainActivity.class);
        openIntent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) {
            piFlags |= PendingIntent.FLAG_IMMUTABLE;
        }
        PendingIntent pi = PendingIntent.getActivity(this, FOCUS_NOTIF_ID, openIntent, piFlags);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, FOCUS_CHANNEL_ID)
                : new Notification.Builder(this);
        builder.setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle(title != null && !title.isEmpty() ? title : "Focus Grove Complete")
                .setContentText(body != null && !body.isEmpty() ? body : "Your sapling has blossomed and awaits harvest.")
                .setAutoCancel(true)
                .setContentIntent(pi);
        nm.notify(FOCUS_NOTIF_ID, builder.build());
    }

    public final class VerdantBridge {
        @JavascriptInterface
        public boolean isNativeApp() {
            return true;
        }

        @JavascriptInterface
        public void saveJsonFile(final String text) {
            if (text == null) return;
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    writeToDownloads(text.getBytes(StandardCharsets.UTF_8), "application/json");
                }
            });
        }

        @JavascriptInterface
        public void setKeepScreenOn(final boolean keepOn) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (keepOn) {
                        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    } else {
                        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    }
                }
            });
        }

        @JavascriptInterface
        public void scheduleFocusNotification(final long delayMs, final String title, final String body) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                        requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF_PERM);
                    }
                    if (pendingFocusNotifRunnable != null) {
                        focusHandler.removeCallbacks(pendingFocusNotifRunnable);
                    }
                    pendingFocusNotifRunnable = new Runnable() {
                        @Override
                        public void run() {
                            showFocusReadyNotification(title, body);
                        }
                    };
                    focusHandler.postDelayed(pendingFocusNotifRunnable, Math.max(1000L, delayMs));
                }
            });
        }

        @JavascriptInterface
        public void cancelFocusNotification() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (pendingFocusNotifRunnable != null) {
                        focusHandler.removeCallbacks(pendingFocusNotifRunnable);
                        pendingFocusNotifRunnable = null;
                    }
                    NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                    if (nm != null) nm.cancel(FOCUS_NOTIF_ID);
                }
            });
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
        if (requestCode == REQ_CAMERA_PERM) {
            launchFileOrCameraChooser(granted && acceptsImages(pendingChooserParams), pendingChooserParams);
        } else if (requestCode == REQ_WEB_CAM_PERM && pendingWebPermission != null) {
            PermissionRequest req = pendingWebPermission;
            pendingWebPermission = null;
            if (granted) req.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else req.deny();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQ_FILE_CHOOSER) return;
        ValueCallback<Uri[]> cb = pendingFileCallback;
        pendingFileCallback = null;
        pendingChooserParams = null;
        if (cb == null) return;

        Uri[] results = null;
        if (resultCode == Activity.RESULT_OK) {
            if (data != null && (data.getData() != null || data.getClipData() != null)) {
                if (data.getClipData() != null) {
                    ClipData clip = data.getClipData();
                    results = new Uri[clip.getItemCount()];
                    for (int i = 0; i < clip.getItemCount(); i++) {
                        results[i] = clip.getItemAt(i).getUri();
                    }
                } else {
                    results = new Uri[]{data.getData()};
                }
                cleanupUnusedCameraUri();
            } else if (pendingCameraUri != null) {
                results = new Uri[]{pendingCameraUri};
                pendingCameraUri = null;
            }
        } else {
            cleanupUnusedCameraUri();
        }
        cb.onReceiveValue(results);
    }

    private void cleanupUnusedCameraUri() {
        if (pendingCameraUri != null) {
            try {
                getContentResolver().delete(pendingCameraUri, null, null);
            } catch (Exception ignored) {
            }
            pendingCameraUri = null;
        }
    }

    private static boolean acceptsImages(WebChromeClient.FileChooserParams params) {
        if (params == null) return true;
        if (params.isCaptureEnabled()) return true;
        String[] types = params.getAcceptTypes();
        if (types == null || types.length == 0) return true;
        for (String t : types) {
            if (t == null || t.isEmpty() || t.contains("image")) return true;
        }
        return false;
    }

    private void launchFileOrCameraChooser(boolean includeCamera, WebChromeClient.FileChooserParams params) {
        pendingCameraUri = null;
        Intent contentIntent = new Intent(Intent.ACTION_GET_CONTENT);
        contentIntent.addCategory(Intent.CATEGORY_OPENABLE);
        contentIntent.setType(includeCamera ? "image/*" : "*/*");

        Intent cameraIntent = null;
        if (includeCamera && getPackageManager().hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY)) {
            try {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Images.Media.DISPLAY_NAME, "vk_specimen_" + System.currentTimeMillis() + ".jpg");
                values.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                pendingCameraUri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                if (pendingCameraUri != null) {
                    cameraIntent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                    cameraIntent.putExtra(MediaStore.EXTRA_OUTPUT, pendingCameraUri);
                }
            } catch (Exception e) {
                pendingCameraUri = null;
                cameraIntent = null;
            }
        }

        Intent chooser = Intent.createChooser(contentIntent, includeCamera ? "Capture or Choose Specimen" : "Select Chronicle File");
        if (cameraIntent != null) {
            chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cameraIntent});
        }
        try {
            startActivityForResult(chooser, REQ_FILE_CHOOSER);
        } catch (Exception e) {
            if (pendingFileCallback != null) {
                pendingFileCallback.onReceiveValue(null);
                pendingFileCallback = null;
                pendingChooserParams = null;
            }
            cleanupUnusedCameraUri();
        }
    }

    private void saveDataUrlToDownloads(String dataUrl, String fallbackMime) {
        try {
            int comma = dataUrl.indexOf(',');
            if (comma < 5) return;
            String header = dataUrl.substring(5, comma);
            String payload = dataUrl.substring(comma + 1);
            boolean isBase64 = header.endsWith(";base64");
            String mime = isBase64 ? header.substring(0, header.length() - 7) : header;
            if (mime.isEmpty()) {
                mime = (fallbackMime != null && !fallbackMime.isEmpty()) ? fallbackMime : "application/octet-stream";
            }
            byte[] bytes = isBase64
                    ? Base64.decode(payload, Base64.DEFAULT)
                    : URLDecoder.decode(payload, "UTF-8").getBytes(StandardCharsets.UTF_8);

            writeToDownloads(bytes, mime);
        } catch (Exception e) {
            Toast.makeText(this, "Could not save file", Toast.LENGTH_SHORT).show();
        }
    }

    private void writeToDownloads(byte[] bytes, String mime) {
        try {
            String ext = mime.contains("png") ? "png" : mime.contains("json") ? "json" : "dat";
            String filename = "verdant-knight-" + System.currentTimeMillis() + "." + ext;

            if (Build.VERSION.SDK_INT >= 29) {
                ContentResolver resolver = getContentResolver();
                ContentValues cv = new ContentValues();
                cv.put(MediaStore.Downloads.DISPLAY_NAME, filename);
                cv.put(MediaStore.Downloads.MIME_TYPE, mime);
                Uri outUri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                if (outUri != null) {
                    try (OutputStream os = resolver.openOutputStream(outUri)) {
                        if (os != null) os.write(bytes);
                    }
                    Toast.makeText(this, "Saved to Downloads: " + filename, Toast.LENGTH_SHORT).show();
                }
            } else {
                File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (dir != null && (dir.exists() || dir.mkdirs())) {
                    File outFile = new File(dir, filename);
                    try (FileOutputStream fos = new FileOutputStream(outFile)) {
                        fos.write(bytes);
                    }
                    Toast.makeText(this, "Saved to Downloads: " + filename, Toast.LENGTH_SHORT).show();
                }
            }
        } catch (Exception e) {
            Toast.makeText(this, "Could not save file", Toast.LENGTH_SHORT).show();
        }
    }

    private static String mimeForPath(String relPath) {
        String lower = relPath.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html")) return "text/html";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "application/javascript";
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".gif")) return "image/gif";
        return "application/octet-stream";
    }

    private static boolean isTextMime(String mime) {
        return mime.startsWith("text/") || mime.endsWith("javascript") || mime.endsWith("json") || mime.endsWith("svg+xml");
    }
}
