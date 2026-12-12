package com.jarvis.assistant

import android.app.Application
import android.util.Log
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    Diag.log("app:reactHost:create")
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
          add(DiagPackage())
          add(LlamaPackage())
          Diag.log("app:reactHost:packages-ready")
        },
    )
  }

  override fun onCreate() {
    super.onCreate()

    Diag.init(this)
    Diag.log("app:onCreate")

    val previousHandler = Thread.getDefaultUncaughtExceptionHandler()
    Thread.setDefaultUncaughtExceptionHandler { thread, error ->
      Diag.log(
        "app:uncaught on ${thread.name}: ${Log.getStackTraceString(error)}",
      )
      previousHandler?.uncaughtException(thread, error)
    }

    loadReactNative(this)
    Diag.log("app:loadReactNative:done")
  }
}
