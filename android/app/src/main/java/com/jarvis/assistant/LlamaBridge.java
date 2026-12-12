package com.jarvis.assistant;

import androidx.annotation.NonNull;

/**
 * Thin JNI surface over the vendored llama.cpp build.
 *
 * The library is loaded defensively: a missing or incompatible library is
 * reported as a string instead of terminating the process. Model loading,
 * context creation, and token generation belong to Phase 5/6.
 */
public final class LlamaBridge {
    private static final boolean LOADED;
    private static final String LOAD_ERROR;

    static {
        boolean loaded = false;
        String error = "";

        try {
            Diag.log("engine:load:start");
            System.loadLibrary("jarvisllama");
            loaded = true;
            Diag.log("engine:load:ok");
        } catch (Throwable failure) {
            error = String.valueOf(failure);
            Diag.log("engine:load:failed " + error);
        }

        LOADED = loaded;
        LOAD_ERROR = error;
    }

    private LlamaBridge() {}

    @NonNull
    public static String version() {
        if (!LOADED) {
            return "unavailable (" + LOAD_ERROR + ")";
        }

        Diag.log("engine:jni:call");
        String version = nativeVersion();
        Diag.log("engine:jni:ok " + version);
        return version;
    }

    @NonNull
    private static native String nativeVersion();
}
