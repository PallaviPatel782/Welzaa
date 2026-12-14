package com.welzaa

import android.content.pm.PackageManager
import android.os.Build
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class PipModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  companion object {
    @Volatile
    var isVideoCallActive: Boolean = false
  }

  override fun getName(): String = "PipModule"

  @ReactMethod
  fun setVideoCallActive(active: Boolean) {
    isVideoCallActive = active
    val activity = MainActivity.currentActivityRef?.get() ?: return
    activity.runOnUiThread {
      activity.updateAutoPipParams(active)
    }
  }

  @ReactMethod
  fun enterPipMode() {
    if (!isVideoCallActive) return
    val activity = MainActivity.currentActivityRef?.get() ?: return
    activity.runOnUiThread {
      activity.enterPipIfSupported()
    }
  }

  @ReactMethod
  fun isPipSupported(promise: Promise) {
    val supported =
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
        reactApplicationContext.packageManager.hasSystemFeature(
          PackageManager.FEATURE_PICTURE_IN_PICTURE,
        )
    promise.resolve(supported)
  }
}
