#!/bin/bash
# Compila el APK sin Android Studio ni Gradle, con paquetes de Ubuntu:
#   apt-get install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
set -euo pipefail
cd "$(dirname "$0")"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
O=build/manual; rm -rf $O; mkdir -p $O/cls
# aapt pide el paquete en el manifiesto; Gradle lo pone solo desde build.gradle
sed 's/<manifest /<manifest package="com.mikasa.cien" /' src/main/AndroidManifest.xml > $O/AndroidManifest.xml
aapt package -f -m -F $O/base.apk -M $O/AndroidManifest.xml -S src/main/res -A src/main/assets -I "$JAR" \
  --min-sdk-version 24 --target-sdk-version 34 --version-code 1 --version-name 1.0 \
  2> $O/aapt.log || { cat $O/aapt.log; exit 1; }
javac -nowarn --release 8 -cp "$JAR" -d $O/cls $(find src/main/java -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$O/classes.dex $O/cls
(cd $O && aapt add base.apk classes.dex >/dev/null)
zipalign -f 4 $O/base.apk $O/alineado.apk
apksigner sign --ks debug.keystore --ks-pass pass:android --min-sdk-version 24 --out build/100-sinaloenses.apk $O/alineado.apk
echo "Listo: cien/build/100-sinaloenses.apk"
