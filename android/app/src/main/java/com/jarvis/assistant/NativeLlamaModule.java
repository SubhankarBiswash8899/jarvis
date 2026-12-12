package com.jarvis.assistant;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.module.annotations.ReactModule;

/**
 * TurboModule that exposes the linked llama.cpp engine to JavaScript.
 *
 * The call is asynchronous so engine loading can never block or crash the
 * JavaScript startup path. A missing native library or an unexpected JNI
 * failure rejects the promise instead of terminating the process.
 */
@ReactModule(name = NativeLlamaModule.NAME)
public class NativeLlamaModule extends NativeLlamaSpec {
    public static final String NAME = "NativeLlama";

    public NativeLlamaModule(ReactApplicationContext reactContext) {
        super(reactContext);
        Diag.log("engine:module:ctor");
    }

    @Override
    @NonNull
    public String getName() {
        return NAME;
    }

    @Override
    @ReactMethod
    public void getEngineVersion(Promise promise) {
        Diag.log("engine:module:call");

        try {
            String version = LlamaBridge.version();
            Diag.log("engine:module:resolved " + version);
            promise.resolve(version);
        } catch (Throwable error) {
            Diag.log("engine:module:rejected " + error);
            promise.reject("E_ENGINE_UNAVAILABLE", "llama.cpp engine is not available", error);
        }
    }
}
