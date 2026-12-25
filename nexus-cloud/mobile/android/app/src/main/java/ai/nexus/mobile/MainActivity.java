package ai.nexus.mobile;
import android.app.Activity;
import android.os.Bundle;
import android.app.ActivityManager;
import android.content.Intent;
import android.widget.*;
import android.graphics.Color;
import android.net.Uri;
public class MainActivity extends Activity {
 private TextView status, transcript;
 private LinearLayout messages;
 private ScrollView scroll;
 private int dp(int n){return (int)(n*getResources().getDisplayMetrics().density+0.5f);}
 private android.graphics.drawable.GradientDrawable surface(int color,int radius){android.graphics.drawable.GradientDrawable d=new android.graphics.drawable.GradientDrawable();d.setColor(color);d.setCornerRadius(dp(radius));return d;}
 private TextView label(String text,int size,int color){TextView t=new TextView(this);t.setText(text);t.setTextSize(size);t.setTextColor(color);return t;}
 private void render(){
 messages.removeAllViews();
 String all=transcript.getText().toString();
 if(all.isEmpty()){TextView welcome=label("What are we building today?",26,Color.WHITE);welcome.setPadding(dp(8),dp(80),dp(8),dp(16));welcome.setGravity(17);welcome.setTypeface(null,1);messages.addView(welcome);suggest("⌘   Write code","Help me write code for ");suggest("◇   Build a Roblox game","Help me design a Roblox game.");suggest("✧   Explore an idea","Help me explore an idea.");}
 else {for(String item:all.split("\\n\\n(?=You: |Nexus: )")){boolean user=item.startsWith("You: ");TextView bubble=label(item.replaceFirst("^(You: |Nexus: )","").trim(),16,0xffeeeeef);bubble.setTextIsSelectable(true);bubble.setLineSpacing(dp(4),1f);bubble.setPadding(dp(14),dp(12),dp(14),dp(12));bubble.setBackground(surface(user?0xff303030:0xff171717,18));LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.setMargins(user?dp(40):0,dp(8),user?0:dp(16),dp(8));if(!user)messages.addView(label("Nexus",13,0xffaaaaaa));messages.addView(bubble,p);}}
 scroll.post(()->scroll.fullScroll(android.view.View.FOCUS_DOWN));
 }
 private boolean ready=false;
 private boolean downloading=false;
 private void downloadModel(){
 if(downloading||generating)return;
 new android.app.AlertDialog.Builder(this).setTitle("Install local AI").setMessage("Qwen2.5-Coder 0.5B, approximately 400 MB. Wi-Fi recommended. No API fees.").setNegativeButton("Cancel",null).setPositiveButton("Download",(d,w)->{
 downloading=true;ready=false;status.setText("Downloading model…");
 io.submit(()->{java.io.File tmp=new java.io.File(getFilesDir(),"download.gguf");try{
 if(!NativeEngine.available())throw new java.io.IOException("Local engine unavailable");
 if(getFilesDir().getUsableSpace()<1000000000L)throw new java.io.IOException("Insufficient storage");
 java.net.HttpURLConnection connection=(java.net.HttpURLConnection)new java.net.URL("https://huggingface.co/Qwen/Qwen2.5-Coder-0.5B-Instruct-GGUF/resolve/main/qwen2.5-coder-0.5b-instruct-q4_k_m.gguf").openConnection();
 connection.setConnectTimeout(20000);connection.setReadTimeout(30000);
 try(java.io.InputStream in=connection.getInputStream();java.io.OutputStream out=new java.io.FileOutputStream(tmp)){
 byte[] header=new byte[4];new java.io.DataInputStream(in).readFully(header);if(!java.util.Arrays.equals(header,new byte[]{71,71,85,70}))throw new java.io.IOException("Invalid model");
 out.write(header);byte[] buf=new byte[65536];int n;long total=4,last=0;while((n=in.read(buf))!=-1){total+=n;if(total>1000000000L)throw new java.io.IOException("Model too large");out.write(buf,0,n);if(total-last>5000000){last=total;final long mb=total/1000000;runOnUiThread(()->status.setText("Downloading · "+mb+" MB"));}}}finally{connection.disconnect();}
 java.io.File model=new java.io.File(getFilesDir(),"model.gguf");if(!tmp.renameTo(model))throw new java.io.IOException("Cannot save model");
 boolean ok=engine.open(model.getAbsolutePath(),2048,4).get();runOnUiThread(()->{ready=ok;status.setText(ok?"Local · Qwen Coder ready":"Model load failed");});
 }catch(Exception e){tmp.delete();runOnUiThread(()->status.setText("Download error: "+e.getMessage()));}finally{runOnUiThread(()->downloading=false);}});
 }).show();
 }

 private boolean generating=false;
 private EditText composer;
 private TextView action(String text,Runnable run){TextView t=label(text,22,0xffeeeeee);t.setGravity(17);t.setMinWidth(dp(48));t.setMinHeight(dp(48));t.setOnClickListener(v->run.run());return t;}
 private void suggest(String title,String prompt){TextView t=label(title,15,0xffdddddd);t.setPadding(dp(16),dp(14),dp(16),dp(14));t.setBackground(surface(0xff252525,16));LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.topMargin=dp(8);messages.addView(t,p);t.setOnClickListener(v->{composer.setText(prompt);composer.requestFocus();});}

 private void append(String text){
 transcript.append(text+"\n\n"); render();
 getPreferences(0).edit().putString("transcript",transcript.getText().toString()).apply();
 }
 private void restoreModel(){
 java.io.File model=new java.io.File(getFilesDir(),"model.gguf");
 if(!model.isFile())return;
 io.submit(()->{try{boolean ok=engine.open(model.getAbsolutePath(),2048,4).get();runOnUiThread(()->{ready=ok;status.setText(ok?"Model loaded":"Model load failed");});}catch(Exception ex){runOnUiThread(()->status.setText("Model error: "+ex.getMessage()));}});
 }
 private final NativeEngine engine=new NativeEngine();
 private final java.util.concurrent.ExecutorService io=java.util.concurrent.Executors.newSingleThreadExecutor();
 private void importModel(Uri uri){
 ready=false;status.setText("Importing model...");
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
 runOnUiThread(()->{ready=ok;status.setText(ok?"Model loaded":"Model load failed");});
 }catch(Exception ex){tmp.delete();runOnUiThread(()->status.setText("Model error: "+ex.getMessage()));}
 });
 }
 @Override protected void onDestroy(){io.shutdownNow();engine.close();super.onDestroy();}
 @Override public void onCreate(Bundle state) {
 super.onCreate(state);
 LinearLayout layout=new LinearLayout(this); layout.setOrientation(1); layout.setPadding(dp(14),dp(12),dp(14),dp(10)); layout.setBackgroundColor(0xff171717);getWindow().setStatusBarColor(0xff171717);getWindow().setNavigationBarColor(0xff171717);getWindow().setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);layout.setOnApplyWindowInsetsListener((v,i)->{android.graphics.Insets x=i.getInsets(android.view.WindowInsets.Type.systemBars() | android.view.WindowInsets.Type.ime());v.setPadding(dp(14),x.top+dp(8),dp(14),x.bottom+dp(8));return i;});
 TextView title=new TextView(this); title.setText("Nexus AI"); title.setTextSize(23); title.setTextColor(Color.WHITE); LinearLayout header=new LinearLayout(this);header.setGravity(android.view.Gravity.CENTER_VERTICAL);layout.addView(header);title.setText("Nexus ▾");title.setTextSize(20);title.setTypeface(null,1);
 ActivityManager.MemoryInfo info=new ActivityManager.MemoryInfo(); getSystemService(ActivityManager.class).getMemoryInfo(info);
 status=new TextView(this); status.setText(NativeEngine.available()?"Local · Select a model":"Local engine unavailable"); status.setTextColor(Color.LTGRAY); status.setTextSize(12);layout.addView(status);
 Button choose=new Button(this); choose.setText("Select GGUF model"); choose.setOnClickListener(v->{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(Intent.CATEGORY_OPENABLE);startActivityForResult(i,10);});
 Button update=new Button(this); update.setText("Check for updates"); update.setOnClickListener(v->UpdateManager.check(this,true));
 transcript=new TextView(this);transcript.setTextColor(Color.WHITE);transcript.setText(getPreferences(0).getString("transcript",""));
 scroll=new ScrollView(this);messages=new LinearLayout(this);messages.setOrientation(1);scroll.addView(messages);layout.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
 LinearLayout dock=new LinearLayout(this);dock.setGravity(android.view.Gravity.CENTER_VERTICAL);dock.setPadding(dp(8),dp(4),dp(8),dp(4));dock.setBackground(surface(0xff2b2b2b,28));EditText input=new EditText(this);composer=input;input.setMaxLines(5);input.setTextSize(16);input.setHint("Ask Nexus");input.setTextColor(Color.WHITE);input.setBackgroundColor(Color.TRANSPARENT);input.setPadding(dp(16),dp(12),dp(16),dp(12));input.setHintTextColor(0xffa5a9b5);dock.addView(input,new LinearLayout.LayoutParams(0,-2,1));
 Button send=new Button(this);send.setText("↑");send.setTextSize(24);send.setTextColor(0xff171717);send.setMinWidth(0);send.setMinimumWidth(0);send.setPadding(0,0,0,0);send.setBackground(surface(Color.WHITE,24));dock.addView(send,new LinearLayout.LayoutParams(dp(44),dp(44)));layout.addView(dock);TextView footer=label("Nexus runs locally on your device",11,0xff888888);footer.setGravity(17);footer.setPadding(0,dp(8),0,0);layout.addView(footer);
 send.setOnClickListener(v->{String prompt=input.getText().toString().trim();if(!ready){status.setText("Load a model first");return;}if(prompt.isEmpty())return;
 String previous=transcript.getText().toString();String context=previous.substring(Math.max(0,previous.length()-2500));
 append("You: "+prompt);input.setText("");generating=true;send.setEnabled(false);choose.setEnabled(false);status.setText("Nexus is thinking…");
 io.submit(()->{try{String answer=engine.ask("You are Nexus, a coding assistant.\n"+context+"\nUser: "+prompt+"\nAssistant:").get();runOnUiThread(()->append("Nexus: "+answer));}catch(Exception ex){runOnUiThread(()->status.setText("Inference error: "+ex.getMessage()));}finally{runOnUiThread(()->{generating=false;send.setEnabled(true);choose.setEnabled(true);status.setText("Local · Model ready");});}});
 });
 Button clear=new Button(this);clear.setText("Clear conversation");clear.setOnClickListener(v->{transcript.setText("");render();getPreferences(0).edit().remove("transcript").apply();});Button menu=new Button(this);menu.setText("Settings · Models · Updates");menu.setOnClickListener(v->new android.app.AlertDialog.Builder(this).setTitle("Nexus settings").setItems(new String[]{"Download local AI","Import model","Check for updates","New conversation"},(d,w)->{if(generating||downloading)return;if(w==0)downloadModel();else if(w==1)choose.performClick();else if(w==2)update.performClick();else clear.performClick();}).show());header.addView(action("☰",()->menu.performClick()));header.addView(title,new LinearLayout.LayoutParams(0,-2,1));title.setOnClickListener(v->menu.performClick());header.addView(action("＋",()->{if(!generating)new android.app.AlertDialog.Builder(this).setMessage("Clear current conversation?").setNegativeButton("Cancel",null).setPositiveButton("New chat",(d,w)->clear.performClick()).show();}));
 setContentView(layout);
 render();restoreModel();
 UpdateManager.check(this,false);
 }
 @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request==10&&result==RESULT_OK&&data!=null&&data.getData()!=null){Uri uri=data.getData();try{getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);getPreferences(0).edit().putString("model_uri",uri.toString()).apply();importModel(uri);}catch(SecurityException e){status.setText("Unable to retain access to selected file.");}}}
}
