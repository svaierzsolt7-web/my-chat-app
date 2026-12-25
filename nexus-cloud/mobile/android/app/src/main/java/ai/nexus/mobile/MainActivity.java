package ai.nexus.mobile;
import android.app.Activity;
import android.os.Bundle;
import android.app.ActivityManager;
import android.content.Intent;
import android.widget.*;
import android.graphics.Color;
import android.net.Uri;
public class MainActivity extends Activity {
 private TextView status;
 @Override public void onCreate(Bundle state) {
 super.onCreate(state);
 LinearLayout layout=new LinearLayout(this); layout.setOrientation(1); layout.setPadding(32,64,32,32); layout.setBackgroundColor(Color.rgb(16,19,24));
 TextView title=new TextView(this); title.setText("Nexus AI"); title.setTextSize(32); title.setTextColor(Color.WHITE); layout.addView(title);
 ActivityManager.MemoryInfo info=new ActivityManager.MemoryInfo(); getSystemService(ActivityManager.class).getMemoryInfo(info);
 status=new TextView(this); status.setText(String.format("Device RAM: %.1f GiB\nAvailable: %.1f GiB\nInference engine not installed",info.totalMem/1073741824.0,info.availMem/1073741824.0)); status.setTextColor(Color.LTGRAY); layout.addView(status);
 Button choose=new Button(this); choose.setText("Select GGUF model"); choose.setOnClickListener(v->{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(Intent.CATEGORY_OPENABLE);startActivityForResult(i,10);});layout.addView(choose);
 Button update=new Button(this); update.setText("Check for updates"); update.setOnClickListener(v->UpdateManager.check(this,true));layout.addView(update);
 setContentView(layout);
 UpdateManager.check(this,false);
 }
 @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request==10&&result==RESULT_OK&&data!=null&&data.getData()!=null){Uri uri=data.getData();try{getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);getPreferences(0).edit().putString("model_uri",uri.toString()).apply();status.setText("Model selected. Native inference integration pending.");}catch(SecurityException e){status.setText("Unable to retain access to selected file.");}}}
}
