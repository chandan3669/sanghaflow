import fs from "node:fs";
import path from "node:path";

const androidDir = path.resolve(process.cwd(), "android");
const manifestPath = path.join(androidDir, "app/src/main/AndroidManifest.xml");
const mainActivityPath = path.join(
  androidDir,
  "app/src/main/java/in/sanghaflow/app/MainActivity.java"
);

if (!fs.existsSync(manifestPath)) {
  console.error("AndroidManifest.xml not found. Run `npx cap add android` first.");
  process.exit(1);
}

let manifest = fs.readFileSync(manifestPath, "utf8");

if (!manifest.includes('android:usesCleartextTraffic="true"')) {
  manifest = manifest.replace(
    "<application",
    '<application\n        android:usesCleartextTraffic="true"'
  );
}

const permissions = [
  "android.permission.INTERNET",
  "android.permission.ACCESS_NETWORK_STATE",
  "android.permission.RECORD_AUDIO",
  "android.permission.MODIFY_AUDIO_SETTINGS",
];

for (const perm of permissions) {
  const tag = `<uses-permission android:name="${perm}" />`;
  if (!manifest.includes(perm)) {
    manifest = manifest.replace("</manifest>", `    ${tag}\n</manifest>`);
  }
}

if (!manifest.includes("android.speech.RecognitionService")) {
  const queriesBlock = `
    <queries>
        <intent>
            <action android:name="android.speech.RecognitionService" />
        </intent>
        <intent>
            <action android:name="android.intent.action.TTS_SERVICE" />
        </intent>
    </queries>
</manifest>`;
  manifest = manifest.replace("</manifest>", queriesBlock);
}

fs.writeFileSync(manifestPath, manifest, "utf8");
console.log("Patched AndroidManifest.xml successfully.");

if (fs.existsSync(mainActivityPath)) {
  const mainActivitySource = `package in.sanghaflow.app;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.webkit.PermissionRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;

public class MainActivity extends BridgeActivity {

    private static final int REQUEST_RECORD_AUDIO_CODE = 1001;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(
                this,
                new String[] { Manifest.permission.RECORD_AUDIO },
                REQUEST_RECORD_AUDIO_CODE
            );
        }

        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();
            WebSettings settings = webView.getSettings();
            settings.setDomStorageEnabled(true);
            settings.setJavaScriptEnabled(true);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);

            webView.setWebChromeClient(new BridgeWebChromeClient(this.bridge) {
                @Override
                public void onPermissionRequest(final PermissionRequest request) {
                    runOnUiThread(() -> {
                        for (String resource : request.getResources()) {
                            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) {
                                request.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE });
                                return;
                            }
                        }
                        super.onPermissionRequest(request);
                    });
                }
            });
        }
    }
}
`;
  fs.writeFileSync(mainActivityPath, mainActivitySource, "utf8");
  console.log("Patched MainActivity.java successfully.");
}
