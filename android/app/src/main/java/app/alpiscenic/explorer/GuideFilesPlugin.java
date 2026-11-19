package app.alpiscenic.explorer;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.print.PrintManager;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;

@CapacitorPlugin(name = "GuideFiles")
public class GuideFilesPlugin extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        String name = call.getString("name"), mime = call.getString("mime");
        if (name == null || mime == null || call.getString("data") == null) {
            call.reject("Missing export data");
            return;
        }
        Intent pick = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(call, pick, "documentChosen");
    }

    @ActivityCallback
    private void documentChosen(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject answer = new JSObject();
        if (result.getResultCode() == Activity.RESULT_CANCELED) {
            answer.put("saved", false);
            call.resolve(answer);
            return;
        }
        Uri uri = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            call.reject("No output document");
            return;
        }
        try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (out == null) throw new IOException("Document unavailable");
            out.write(Base64.decode(call.getString("data"), Base64.DEFAULT));
        } catch (IOException | RuntimeException e) {
            call.reject("Could not write export", e);
            return;
        }
        answer.put("saved", true);
        call.resolve(answer);
    }

    @PluginMethod
    public void printGuide(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                PrintManager manager = (PrintManager)getActivity().getSystemService(Context.PRINT_SERVICE);
                if (manager == null) { call.reject("Print service unavailable"); return; }
                String name = "AlpiScenic itinerary";
                manager.print(name, getBridge().getWebView().createPrintDocumentAdapter(name), null);
                call.resolve();
            } catch (RuntimeException e) {
                call.reject("Could not open print service", e);
            }
        });
    }
}
