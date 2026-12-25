#include <jni.h>
#include <llama.h>
#include <string>
#include <vector>
#include <mutex>
#include <algorithm>
struct Engine { llama_model *model; int context; int threads; };
static std::once_flag init;
static std::string str(JNIEnv* e,jstring s){const char* p=e->GetStringUTFChars(s,nullptr);if(!p)return {};std::string r(p);e->ReleaseStringUTFChars(s,p);return r;}
extern "C" JNIEXPORT jlong JNICALL Java_ai_nexus_mobile_NativeEngine_load(JNIEnv* e,jclass,jstring path,jint context,jint threads){
 std::call_once(init,[]{llama_backend_init();});
 auto p=llama_model_default_params();p.n_gpu_layers=0;
 auto m=llama_model_load_from_file(str(e,path).c_str(),p);
 if(!m)return 0;
 return reinterpret_cast<jlong>(new Engine{m,std::clamp((int)context,512,8192),std::clamp((int)threads,1,8)});
}
extern "C" JNIEXPORT void JNICALL Java_ai_nexus_mobile_NativeEngine_unload(JNIEnv*,jclass,jlong h){auto a=reinterpret_cast<Engine*>(h);if(a){llama_model_free(a->model);delete a;}}
extern "C" JNIEXPORT jstring JNICALL Java_ai_nexus_mobile_NativeEngine_generate(JNIEnv* e,jclass,jlong h,jstring prompt,jint maxTokens){
 auto a=reinterpret_cast<Engine*>(h);if(!a)return e->NewStringUTF("Model unavailable");
 auto cp=llama_context_default_params();cp.n_ctx=a->context;cp.n_batch=a->context;cp.n_threads=a->threads;cp.n_threads_batch=a->threads;
 auto ctx=llama_init_from_model(a->model,cp);if(!ctx)return e->NewStringUTF("Context allocation failed");
 auto vocab=llama_model_get_vocab(a->model);auto input=str(e,prompt);
 std::vector<llama_token> tokens(a->context);
 int n=llama_tokenize(vocab,input.data(),input.size(),tokens.data(),tokens.size(),true,true);
 std::string result;
 if(n<=0||n>=a->context){llama_free(ctx);return e->NewStringUTF("Prompt exceeds context or is empty");}
 auto sampler=llama_sampler_init_greedy();
 if(llama_decode(ctx,llama_batch_get_one(tokens.data(),n))==0){
 for(int i=0;i<std::min((int)maxTokens,a->context-n);++i){
 auto token=llama_sampler_sample(sampler,ctx,-1);
 if(llama_vocab_is_eog(vocab,token))break;
 char piece[1024];int len=llama_token_to_piece(vocab,token,piece,sizeof(piece),0,true);
 if(len>0)result.append(piece,len);
 if(llama_decode(ctx,llama_batch_get_one(&token,1))!=0)break;
 }}
 llama_sampler_free(sampler);llama_free(ctx);
 // Decode UTF-8 via Java String rather than JNI modified UTF-8.
 auto bytes=e->NewByteArray(result.size());e->SetByteArrayRegion(bytes,0,result.size(),reinterpret_cast<const jbyte*>(result.data()));
 auto cls=e->FindClass("java/lang/String");auto ctor=e->GetMethodID(cls,"<init>","([BLjava/lang/String;)V");
 return (jstring)e->NewObject(cls,ctor,bytes,e->NewStringUTF("UTF-8"));
}
