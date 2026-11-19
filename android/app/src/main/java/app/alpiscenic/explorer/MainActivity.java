package app.alpiscenic.explorer;

import com.getcapacitor.BridgeActivity;
import android.os.Bundle;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(GuideFilesPlugin.class);
        registerPlugin(DrivePlugin.class);
        super.onCreate(state);
    }
}
