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
 private final NativeEngine engine=new NativeEngine();
 private final java.util.concurrent.ExecutorService io=java.util.concurrent.Executors.newSingleThreadExecutor();
 private void importModel(Uri uri){
 status.setText("Importing model...");
 io.submit(()->{
 java.io.File tmp=new java.io.File(getFilesDir(),"model.gguf.tmp");
 try {
 if(!NativeEngine.available())throw new IllegalStateException("Native library unavailable");
 try(java.io.InputStream in=getContentResolver().openInputStream(uri);java.io.OutputStream out=new java.io.FileOutputStream(tmp)){
 if(in==null)throw new java.io.IOException("Cannot open model");
 byte[] header=new byte[4];new java.io.DataInputStream(in).readFully(header);
 if(!java.util.Arrays.equals(header,new byte[]{71,71,85,70}))throw new java.io.IOException("Not a GGUF file");
 out.write(header);byte[] buf=new byte[1024*1024];int n;while((n=in.read(buf))!=-1)out.write(buf,0,n);
 }
 java.io.File model=new java.io.File(getFilesDir(),"model.gguf");
 if(!tmp.renameTo(model))throw new java.io.IOException("Cannot save model");
 boolean ok=engine.open(model.getAbsolutePath(),2048,4).get();
 runOnUiThread(()->status.setText(ok?"Model loaded":"Model load failed"));
 }catch(Exception ex){tmp.delete();runOnUiThread(()->status.setText("Model error: "+ex.getMessage()));}
 });
 }
 @Override protected void onDestroy(){io.shutdownNow();engine.close();super.onDestroy();}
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
 @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request==10&&result==RESULT_OK&&data!=null&&data.getData()!=null){Uri uri=data.getData();try{getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);getPreferences(0).edit().putString("model_uri",uri.toString()).apply();importModel(uri);}catch(SecurityException e){status.setText("Unable to retain access to selected file.");}}}
}
