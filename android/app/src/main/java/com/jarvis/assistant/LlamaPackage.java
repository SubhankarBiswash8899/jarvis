package com.jarvis.assistant;

import androidx.annotation.Nullable;

import com.facebook.react.BaseReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.module.model.ReactModuleInfo;
import com.facebook.react.module.model.ReactModuleInfoProvider;

import java.util.HashMap;
import java.util.Map;

/**
 * Registers the local llama.cpp TurboModule. The package is added manually in
 * MainApplication because it lives in the application module itself.
 */
public class LlamaPackage extends BaseReactPackage {
    @Nullable
    @Override
    public NativeModule getModule(String name, ReactApplicationContext reactContext) {
        if (NativeLlamaModule.NAME.equals(name)) {
            return new NativeLlamaModule(reactContext);
        }
        return null;
    }

    @Override
    public ReactModuleInfoProvider getReactModuleInfoProvider() {
        return () -> {
            Map<String, ReactModuleInfo> moduleInfos = new HashMap<>();
            moduleInfos.put(
                    NativeLlamaModule.NAME,
                    new ReactModuleInfo(
                            NativeLlamaModule.NAME,
                            NativeLlamaModule.class.getName(),
                            false,
                            false,
                            false,
                            true));
            return moduleInfos;
        };
    }
}
