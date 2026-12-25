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
 if(all.isEmpty()){TextView welcome=label("What are we building today?",26,Color.WHITE);welcome.setPadding(dp(12),dp(48),dp(12),dp(12));messages.addView(welcome);messages.addView(label("Write code, plan a project, or ask a question.",15,0xffa5a9b5));}
 else {for(String item:all.split("\\n\\n(?=You: |Nexus: )")){boolean user=item.startsWith("You: ");TextView bubble=label(item.replaceFirst("^(You: |Nexus: )","").trim(),16,0xffeeeeef);bubble.setTextIsSelectable(true);bubble.setPadding(dp(14),dp(12),dp(14),dp(12));bubble.setBackground(surface(user?0xff29354a:0xff1b2029,18));LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.setMargins(user?dp(40):0,dp(8),user?0:dp(16),dp(8));messages.addView(label(user?"YOU":"NEXUS",11,0xffa5a9b5));messages.addView(bubble,p);}}
 scroll.post(()->scroll.fullScroll(android.view.View.FOCUS_DOWN));
 }
 private boolean ready=false;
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
 LinearLayout layout=new LinearLayout(this); layout.setOrientation(1); layout.setPadding(dp(16),dp(36),dp(16),dp(16)); layout.setBackgroundColor(Color.rgb(16,19,24));
 TextView title=new TextView(this); title.setText("Nexus AI"); title.setTextSize(23); title.setTextColor(Color.WHITE); layout.addView(title);
 ActivityManager.MemoryInfo info=new ActivityManager.MemoryInfo(); getSystemService(ActivityManager.class).getMemoryInfo(info);
 status=new TextView(this); status.setText(String.format("Device RAM: %.1f GiB\nAvailable: %.1f GiB\nInference engine not installed",info.totalMem/1073741824.0,info.availMem/1073741824.0)); status.setTextColor(Color.LTGRAY); layout.addView(status);
 Button choose=new Button(this); choose.setText("Select GGUF model"); choose.setOnClickListener(v->{Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(Intent.CATEGORY_OPENABLE);startActivityForResult(i,10);});
 Button update=new Button(this); update.setText("Check for updates"); update.setOnClickListener(v->UpdateManager.check(this,true));
 transcript=new TextView(this);transcript.setTextColor(Color.WHITE);transcript.setText(getPreferences(0).getString("transcript",""));
 scroll=new ScrollView(this);messages=new LinearLayout(this);messages.setOrientation(1);scroll.addView(messages);layout.addView(scroll,new LinearLayout.LayoutParams(-1,0,1));
 EditText input=new EditText(this);input.setHint("Ask Nexus");input.setTextColor(Color.WHITE);input.setBackground(surface(0xff222833,20));input.setPadding(dp(16),dp(12),dp(16),dp(12));input.setHintTextColor(0xffa5a9b5);layout.addView(input);
 Button send=new Button(this);send.setText("Send ↑");send.setTextColor(Color.WHITE);send.setBackground(surface(0xff435cc7,20));layout.addView(send);
 send.setOnClickListener(v->{String prompt=input.getText().toString().trim();if(!ready){status.setText("Load a model first");return;}if(prompt.isEmpty())return;
 String previous=transcript.getText().toString();String context=previous.substring(Math.max(0,previous.length()-2500));
 append("You: "+prompt);input.setText("");send.setEnabled(false);choose.setEnabled(false);
 io.submit(()->{try{String answer=engine.ask("You are Nexus, a coding assistant.\n"+context+"\nUser: "+prompt+"\nAssistant:").get();runOnUiThread(()->append("Nexus: "+answer));}catch(Exception ex){runOnUiThread(()->status.setText("Inference error: "+ex.getMessage()));}finally{runOnUiThread(()->{send.setEnabled(true);choose.setEnabled(true);});}});
 });
 Button clear=new Button(this);clear.setText("Clear conversation");clear.setOnClickListener(v->{transcript.setText("");render();getPreferences(0).edit().remove("transcript").apply();});Button menu=new Button(this);menu.setText("Settings · Models · Updates");menu.setOnClickListener(v->new android.app.AlertDialog.Builder(this).setTitle("Nexus settings").setItems(new String[]{"Import model","Check for updates","New conversation"},(d,w)->{if(w==0)choose.performClick();else if(w==1)update.performClick();else clear.performClick();}).show());layout.addView(menu,1);
 setContentView(layout);
 render();restoreModel();
 UpdateManager.check(this,false);
 }
 @Override protected void onActivityResult(int request,int result,Intent data){super.onActivityResult(request,result,data);if(request==10&&result==RESULT_OK&&data!=null&&data.getData()!=null){Uri uri=data.getData();try{getContentResolver().takePersistableUriPermission(uri,Intent.FLAG_GRANT_READ_URI_PERMISSION);getPreferences(0).edit().putString("model_uri",uri.toString()).apply();importModel(uri);}catch(SecurityException e){status.setText("Unable to retain access to selected file.");}}}
}
