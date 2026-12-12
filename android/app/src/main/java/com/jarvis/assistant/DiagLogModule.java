package com.jarvis.assistant;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.module.annotations.ReactModule;

/**
 * Pure Java diagnostics module. It has no native dependencies, so it can log
 * even when the llama.cpp library fails to load.
 */
@ReactModule(name = DiagLogModule.NAME)
public class DiagLogModule extends ReactContextBaseJavaModule {
    public static final String NAME = "DiagLog";

    public DiagLogModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @Override
    @NonNull
    public String getName() {
        return NAME;
    }

    @ReactMethod
    public void write(String message) {
        Diag.log("js " + message);
    }

    @ReactMethod
    public void read(Promise promise) {
        promise.resolve(Diag.read());
    }

    @ReactMethod
    public void exportToDownloads(Promise promise) {
        promise.resolve(Diag.exportNow());
    }
}
