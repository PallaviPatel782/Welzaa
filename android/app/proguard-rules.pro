# Add project specific ProGuard rules here.
-keep class com.welzaa.** { *; }

-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }

-keep class org.webrtc.** { *; }
-keep class livekit.** { *; }
-dontwarn org.webrtc.**

-keep class com.razorpay.** { *; }
-dontwarn com.razorpay.**
-keepclassmembers class * {
  @android.webkit.JavascriptInterface <methods>;
}

-keep class com.margelo.nitro.** { *; }
-dontwarn com.margelo.nitro.**
-dontwarn com.google.**
-dontwarn javax.annotation.**
-dontwarn com.gemalto.jp2.JP2Decoder
