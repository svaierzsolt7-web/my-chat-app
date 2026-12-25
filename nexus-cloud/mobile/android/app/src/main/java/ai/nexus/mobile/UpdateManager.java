package ai.nexus.mobile;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import org.json.*;
import java.net.*;
import java.io.*;
public final class UpdateManager {
 private static final String API="https://api.github.com/repos/svaierzsolt7-web/my-chat-app/releases?per_page=30";
 public static void check(Activity activity, boolean manual) {
 new Thread(()->{
 try {
 HttpURLConnection c=(HttpURLConnection)new URL(API).openConnection();
 c.setConnectTimeout(10000);c.setReadTimeout(10000);c.setRequestProperty("Accept","application/vnd.github+json");
 ByteArrayOutputStream out=new ByteArrayOutputStream();
 try(InputStream in=c.getInputStream()){byte[] buf=new byte[4096];int n;while((n=in.read(buf))!=-1){out.write(buf,0,n);if(out.size()>2000000)throw new IOException("Response too large");}}finally{c.disconnect();}
 JSONArray releases=new JSONArray(out.toString("UTF-8"));
 long installed=android.os.Build.VERSION.SDK_INT>=28?activity.getPackageManager().getPackageInfo(activity.getPackageName(),0).getLongVersionCode():activity.getPackageManager().getPackageInfo(activity.getPackageName(),0).versionCode;
 long best=installed;String link=null;
 for(int i=0;i<releases.length();i++){JSONObject r=releases.getJSONObject(i);String tag=r.optString("tag_name");if(r.optBoolean("draft")||r.optBoolean("prerelease")||!tag.matches("mobile-[0-9]+"))continue;long v=Long.parseLong(tag.substring(7));if(v<=best)continue;JSONArray assets=r.getJSONArray("assets");for(int j=0;j<assets.length();j++){JSONObject a=assets.getJSONObject(j);String u=a.optString("browser_download_url");if(a.optString("name").equals("nexus-mobile.apk")&&u.startsWith("https://github.com/svaierzsolt7-web/my-chat-app/releases/download/")){best=v;link=u;break;}}}
 final String url=link;
 activity.runOnUiThread(()->{if(activity.isFinishing())return;if(url!=null)new AlertDialog.Builder(activity).setTitle("Nexus update available").setMessage("Download the new APK. Android verifies the signing identity when updating the installed app.").setPositiveButton("Download",(d,w)->activity.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)))).setNegativeButton("Later",null).show();else if(manual)new AlertDialog.Builder(activity).setMessage("No newer mobile release found.").setPositiveButton("OK",null).show();});
 }catch(Exception e){if(manual)activity.runOnUiThread(()->new AlertDialog.Builder(activity).setMessage("Unable to check for updates.").setPositiveButton("OK",null).show());}
 }).start();
 }
}
