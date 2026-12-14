package com.welzaa

import android.content.Intent
import android.provider.CalendarContract
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class CalendarModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "CalendarModule"

  @ReactMethod
  fun addEvent(
    title: String,
    description: String,
    location: String,
    startTimeMs: Double,
    endTimeMs: Double,
    promise: Promise,
  ) {
    try {
      val intent = Intent(Intent.ACTION_INSERT).apply {
        data = CalendarContract.Events.CONTENT_URI
        putExtra(CalendarContract.Events.TITLE, title)
        putExtra(CalendarContract.Events.DESCRIPTION, description)
        putExtra(CalendarContract.Events.EVENT_LOCATION, location)
        putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, startTimeMs.toLong())
        putExtra(CalendarContract.EXTRA_EVENT_END_TIME, endTimeMs.toLong())
      }
      val activity = MainActivity.currentActivityRef?.get()
      if (activity != null) {
        activity.startActivity(intent)
        promise.resolve(true)
      } else {
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        reactApplicationContext.startActivity(intent)
        promise.resolve(true)
      }
    } catch (e: Exception) {
      promise.reject("CALENDAR_ERROR", e.message, e)
    }
  }
}
