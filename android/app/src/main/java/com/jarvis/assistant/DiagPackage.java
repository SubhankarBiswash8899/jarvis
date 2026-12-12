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
 * Registers the diagnostics module first so startup logging is available even
 * if the llama.cpp bridge cannot initialise.
 */
public class DiagPackage extends BaseReactPackage {
    public DiagPackage() {
        Diag.log("pkg:diag:ctor");
    }

    @Nullable
    @Override
    public NativeModule getModule(String name, ReactApplicationContext reactContext) {
        if (DiagLogModule.NAME.equals(name)) {
            Diag.log("pkg:diag:getModule");
            return new DiagLogModule(reactContext);
        }
        return null;
    }

    @Override
    public ReactModuleInfoProvider getReactModuleInfoProvider() {
        return () -> {
            Map<String, ReactModuleInfo> moduleInfos = new HashMap<>();
            moduleInfos.put(
                    DiagLogModule.NAME,
                    new ReactModuleInfo(
                            DiagLogModule.NAME,
                            DiagLogModule.class.getName(),
                            false,
                            false,
                            false,
                            true));
            return moduleInfos;
        };
    }
}
