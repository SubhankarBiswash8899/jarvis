package com.jarvis.assistant;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.module.annotations.ReactModule;

/**
 * TurboModule that exposes the linked llama.cpp engine to JavaScript.
 *
 * The version string is queried lazily. A missing native library or an
 * unexpected JNI failure degrades to an empty string instead of crashing the
 * application shell.
 */
@ReactModule(name = NativeLlamaModule.NAME)
public class NativeLlamaModule extends NativeLlamaSpec {
    public static final String NAME = "NativeLlama";

    public NativeLlamaModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @Override
    @NonNull
    public String getName() {
        return NAME;
    }

    @Override
    @Nullable
    public String getEngineVersion() {
        try {
            return LlamaBridge.nativeVersion();
        } catch (Throwable error) {
            return "";
        }
    }
}
