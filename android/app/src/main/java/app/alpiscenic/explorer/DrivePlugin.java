package app.alpiscenic.explorer;

import android.content.Intent;
import android.content.ActivityNotFoundException;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name="MapboxDrive")
public class DrivePlugin extends Plugin {
    @PluginMethod public void preview(PluginCall call) {
        Double lat=call.getDouble("lat"), lng=call.getDouble("lng");
        if(lat==null || lng==null || !Double.isFinite(lat) || !Double.isFinite(lng) || Math.abs(lat)>90 || Math.abs(lng)>180) {
            call.reject("Invalid destination."); return;
        }
        Intent drive=new Intent().setClassName(getContext(), "app.alpiscenic.explorer.DriveActivity");
        drive.putExtra("lat",lat.doubleValue()).putExtra("lng",lng.doubleValue());
        try { getActivity().startActivity(drive); call.resolve(); }
        catch(ActivityNotFoundException e) { call.reject("This APK was built without Mapbox navigation. Enable it and rebuild."); }
    }
}
