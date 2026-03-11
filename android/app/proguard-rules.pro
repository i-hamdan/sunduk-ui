# ════════════════════════════════════════════════════════════
# 🔥 COMPLETE REACT NATIVE PROGUARD RULES
# ════════════════════════════════════════════════════════════

# Keep existing warning suppression
-dontwarn com.gemalto.jp2.JP2Decoder

# ═══════════════════════════════════════
# REACT NATIVE CORE (MUST HAVE!)
# ═══════════════════════════════════════
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.react.bridge.** { *; }
-keep class com.facebook.react.uimanager.** { *; }
-keep class com.facebook.react.views.** { *; }
-keep class com.facebook.react.modules.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }
-keep class com.facebook.react.fabric.** { *; }
-keep class com.facebook.react.config.** { *; }

-dontwarn com.facebook.react.**
-dontwarn com.facebook.hermes.**
-dontwarn com.facebook.jni.**

# ═══════════════════════════════════════
# HERMES ENGINE (CRITICAL!)
# ═══════════════════════════════════════
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

# ═══════════════════════════════════════
# JAVASCRIPT INTERFACE
# ═══════════════════════════════════════
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod <methods>;
}

-keepclassmembers class * {
    @com.facebook.proguard.annotations.DoNotStrip *;
    @com.facebook.common.internal.DoNotStrip *;
}

-keep @com.facebook.proguard.annotations.DoNotStrip class *
-keep @com.facebook.common.internal.DoNotStrip class *

-keepclassmembers class * {
    @com.facebook.react.uimanager.annotations.ReactProp <methods>;
}

-keepclassmembers class * {
    @com.facebook.react.uimanager.annotations.ReactPropGroup <methods>;
}

# ═══════════════════════════════════════
# NATIVE MODULES
# ═══════════════════════════════════════
-keep class * extends com.facebook.react.bridge.ReactContextBaseJavaModule { *; }
-keep class * extends com.facebook.react.bridge.NativeModule { *; }
-keep class * extends com.facebook.react.uimanager.ViewManager { *; }
-keep class * extends com.facebook.react.uimanager.SimpleViewManager { *; }

-keepclassmembers class * {
    native <methods>;
}

# ═══════════════════════════════════════
# YOUR APP PACKAGE
# ═══════════════════════════════════════
-keep class com.islamicbank.** { *; }
-dontwarn com.islamicbank.**

# ═══════════════════════════════════════
# FIREBASE & GOOGLE
# ═══════════════════════════════════════
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }
-dontwarn com.google.firebase.**
-dontwarn com.google.android.gms.**

-keepattributes SourceFile,LineNumberTable
-keep public class * extends java.lang.Exception

# ═══════════════════════════════════════
# OKHTTP & NETWORKING
# ═══════════════════════════════════════
-keep class okhttp3.** { *; }
-keep interface okhttp3.** { *; }
-keep class okio.** { *; }
-dontwarn okhttp3.**
-dontwarn okio.**

# ═══════════════════════════════════════
# IMAGE LIBRARIES (FRESCO)
# ═══════════════════════════════════════
-keep class com.facebook.fresco.** { *; }
-keep class com.facebook.imagepipeline.** { *; }
-keep class com.facebook.drawee.** { *; }
-keep class com.facebook.cache.** { *; }
-keep class com.facebook.common.** { *; }
-dontwarn com.facebook.fresco.**
-dontwarn com.facebook.imagepipeline.**

# ═══════════════════════════════════════
# REACT NAVIGATION
# ═══════════════════════════════════════
-keep class com.swmansion.gesturehandler.** { *; }
-keep class com.swmansion.reanimated.** { *; }
-keep class com.swmansion.rnscreens.** { *; }
-dontwarn com.swmansion.**

# ═══════════════════════════════════════
# COMMON RN LIBRARIES
# ═══════════════════════════════════════
# Async Storage
-keep class com.reactnativecommunity.asyncstorage.** { *; }

# Vector Icons
-keep class com.oblador.vectoricons.** { *; }

# Fast Image
-keep class com.dylanvann.fastimage.** { *; }
-dontwarn com.dylanvann.fastimage.**

# SVG
-keep class com.horcrux.svg.** { *; }

# WebView
-keep class com.reactnativecommunity.webview.** { *; }

# Lottie
-keep class com.airbnb.lottie.** { *; }
-dontwarn com.airbnb.lottie.**

# Linear Gradient
-keep class com.BV.LinearGradient.** { *; }

# ═══════════════════════════════════════
# SOLOADER (IMPORTANT FOR RN!)
# ═══════════════════════════════════════
-keep class com.facebook.soloader.** { *; }
-dontwarn com.facebook.soloader.**

# ═══════════════════════════════════════
# FLIPPER (DEBUG - can be removed)
# ═══════════════════════════════════════
-keep class com.facebook.flipper.** { *; }
-dontwarn com.facebook.flipper.**

# ═══════════════════════════════════════
# GSON / JSON
# ═══════════════════════════════════════
-keep class com.google.gson.** { *; }
-keep class org.json.** { *; }
-dontwarn com.google.gson.**

# ═══════════════════════════════════════
# GENERAL ANDROID KEEPS
# ═══════════════════════════════════════
-keepattributes Signature
-keepattributes *Annotation*
-keepattributes EnclosingMethod
-keepattributes InnerClasses
-keepattributes Exceptions

# Parcelable
-keepclassmembers class * implements android.os.Parcelable {
    public static final android.os.Parcelable$Creator CREATOR;
}

# Serializable
-keepclassmembers class * implements java.io.Serializable {
    static final long serialVersionUID;
    private static final java.io.ObjectStreamField[] serialPersistentFields;
    private void writeObject(java.io.ObjectOutputStream);
    private void readObject(java.io.ObjectInputStream);
    java.lang.Object writeReplace();
    java.lang.Object readResolve();
}

# Enums
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# ═══════════════════════════════════════
# SUPPRESS WARNINGS
# ═══════════════════════════════════════
-dontwarn javax.**
-dontwarn org.codehaus.**
-dontwarn java.nio.**
-dontwarn java.lang.invoke.**
-dontwarn sun.misc.**
-dontwarn android.support.**
-dontwarn androidx.**
-dontwarn org.conscrypt.**
-dontwarn org.bouncycastle.**
-dontwarn org.openjsse.**

# ═══════════════════════════════════════
# REMOVE LOGS IN RELEASE (OPTIONAL)
# ═══════════════════════════════════════
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int d(...);
    public static int i(...);
}
