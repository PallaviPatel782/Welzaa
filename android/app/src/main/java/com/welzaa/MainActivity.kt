package com.welzaa

import android.app.PictureInPictureParams
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import android.util.Rational
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.ReactApplication
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.facebook.react.modules.core.DeviceEventManagerModule
import java.lang.ref.WeakReference

class MainActivity : ReactActivity() {

  companion object {
    var currentActivityRef: WeakReference<MainActivity>? = null
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    currentActivityRef = WeakReference(this)
  }

  override fun onResume() {
    super.onResume()
    currentActivityRef = WeakReference(this)
  }

  override fun onDestroy() {
    if (currentActivityRef?.get() === this) {
      currentActivityRef = null
    }
    super.onDestroy()
  }

  private fun isPipAvailable(): Boolean {
    return Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
      packageManager.hasSystemFeature(PackageManager.FEATURE_PICTURE_IN_PICTURE)
  }

  fun updateAutoPipParams(active: Boolean) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && isPipAvailable() && !isFinishing && !isDestroyed) {
      try {
        val params = PictureInPictureParams.Builder()
          .setAspectRatio(Rational(9, 16))
          .setAutoEnterEnabled(active)
          .build()
        setPictureInPictureParams(params)
      } catch (_: Exception) {
      }
    }
  }

  fun enterPipIfSupported() {
    if (!isPipAvailable() || isInPictureInPictureMode || isFinishing || isDestroyed) {
      return
    }
    try {
      val builder = PictureInPictureParams.Builder()
        .setAspectRatio(Rational(9, 16))
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        builder.setAutoEnterEnabled(PipModule.isVideoCallActive)
      }
      enterPictureInPictureMode(builder.build())
    } catch (_: Exception) {
    }
  }

  override fun onUserLeaveHint() {
    super.onUserLeaveHint()
    if (PipModule.isVideoCallActive) {
      enterPipIfSupported()
    }
  }

  override fun onPictureInPictureModeChanged(
    isInPictureInPictureMode: Boolean,
    newConfig: Configuration,
  ) {
    super.onPictureInPictureModeChanged(isInPictureInPictureMode, newConfig)
    try {
      val reactContext = (application as? ReactApplication)?.reactHost?.currentReactContext
      reactContext
        ?.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
        ?.emit("onPipModeChanged", isInPictureInPictureMode)
    } catch (_: Exception) {
    }
  }

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "Welzaa"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
}
