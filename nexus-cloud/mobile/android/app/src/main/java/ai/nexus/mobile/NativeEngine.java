package ai.nexus.mobile;
import java.util.concurrent.*;
public final class NativeEngine implements AutoCloseable {
 private final ExecutorService worker=Executors.newSingleThreadExecutor();
 private long handle;
 public static boolean available(){try{System.loadLibrary("nexus_llama");return true;}catch(UnsatisfiedLinkError e){return false;}}
 private static native long load(String path,int context,int threads);
 private static native String generate(long handle,String prompt,int maxTokens);
 private static native void unload(long handle);
 public Future<Boolean> open(String path,int context,int threads){return worker.submit(()->{if(!available())throw new IllegalStateException("Native inference library unavailable");if(handle!=0){unload(handle);handle=0;}handle=load(path,context,threads);return handle!=0;});}
 public Future<String> ask(String prompt){return worker.submit(()->{if(handle==0)throw new IllegalStateException("Load a model first");return generate(handle,prompt,512);});}
 public void close(){worker.submit(()->{if(handle!=0){unload(handle);handle=0;}});worker.shutdown();}
}
