package com.jarvis.assistant;

import androidx.annotation.NonNull;

/**
 * Thin JNI surface over the vendored llama.cpp build.
 *
 * Model loading, context creation, and token generation belong to Phase 5/6.
 * Phase 4 verifies that the native engine compiles for arm64, links into the
 * APK, and can be called from JavaScript.
 */
public final class LlamaBridge {
    static {
        System.loadLibrary("jarvisllama");
    }

    private LlamaBridge() {}

    @NonNull
    public static native String nativeVersion();
}
