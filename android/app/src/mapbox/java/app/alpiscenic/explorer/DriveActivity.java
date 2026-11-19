package app.alpiscenic.explorer;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import com.mapbox.geojson.Point;
import com.mapbox.navigation.dropin.NavigationView;

public class DriveActivity extends AppCompatActivity {
    private final ActivityResultLauncher<String[]> location =
        registerForActivityResult(new ActivityResultContracts.RequestMultiplePermissions(), result -> {
            if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) showNavigation();
            else {
                Toast.makeText(this, "Precise location is required for driving guidance.", Toast.LENGTH_LONG).show();
                finish();
            }
        });

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) showNavigation();
        else location.launch(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.ACCESS_FINE_LOCATION});
    }

    private void showNavigation() {
        NavigationView view = new NavigationView(this, null, getString(R.string.mapbox_access_token));
        setContentView(view);
        Point target = Point.fromLngLat(getIntent().getDoubleExtra("lng", 0), getIntent().getDoubleExtra("lat", 0));
        view.post(() -> view.getApi().startDestinationPreview(target));
    }
}
