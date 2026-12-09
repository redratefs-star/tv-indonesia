#!/data/data/com.termux/files/usr/bin/bash
# Pakai: bash build-apk.sh https://NAMA-KAMU.vercel.app
set -e
BASE="${1%/}"
if [ -z "$BASE" ]; then echo "Isi alamat Vercel-mu, contoh: bash build-apk.sh https://tv-indonesia.vercel.app"; exit 1; fi
cd ~/myapp
cp ~/tv-indonesia/index.html www/index.html
cp ~/tv-indonesia/hls.min.js www/hls.min.js
cp ~/tv-indonesia/icon-192.png www/icon-192.png
sed -i "s#var PROXY_BASE=\"\";#var PROXY_BASE=\"$BASE\";#" www/index.html
if ! grep -q usesCleartextTraffic config.xml; then
  sed -i '/<\/widget>/d' config.xml
  cat >> config.xml <<'XML'
    <preference name="scheme" value="http" />
    <preference name="hostname" value="localhost" />
    <platform name="android">
        <edit-config file="app/src/main/AndroidManifest.xml" mode="merge" target="/manifest/application" xmlns:android="http://schemas.android.com/apk/res/android">
            <application android:usesCleartextTraffic="true" />
        </edit-config>
    </platform>
</widget>
XML
fi
cordova build android
APK=platforms/android/app/build/outputs/apk/debug/app-debug.apk
cp "$APK" ~/storage/downloads/TVIndonesia.apk
chmod 644 ~/storage/downloads/TVIndonesia.apk
echo "Selesai: Download/TVIndonesia.apk"
