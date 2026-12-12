#include <jni.h>

#include <string>

#include "llama.h"

extern "C" JNIEXPORT jstring JNICALL
Java_com_jarvis_assistant_LlamaBridge_nativeVersion(JNIEnv * env, jclass /*clazz*/) {
    const char * version = llama_version();
    if (version == nullptr) {
        version = "unknown";
    }
    return env->NewStringUTF(version);
}
