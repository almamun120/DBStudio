# DB Studio (Android)

## লোকাল সেটআপ
    npm install
    npx cap add android      # একবার; তারপর android/ ফোল্ডার commit করুন
    npx cap sync android

## কীস্টোর তৈরি (একবার)
    keytool -genkey -v -keystore release.jks -alias dbstudio -keyalg RSA -keysize 2048 -validity 10000
    base64 -w0 release.jks     # আউটপুট কপি করুন (macOS: base64 -i release.jks)

## GitHub → Settings → Secrets and variables → Actions
- KEYSTORE_BASE64   = উপরের base64 আউটপুট
- KEYSTORE_PASSWORD = কীস্টোরের পাসওয়ার্ড
- KEY_ALIAS         = dbstudio
- KEY_PASSWORD      = কী-র পাসওয়ার্ড

## ব্যবহার
- main-এ push / PR → ডিবাগ APK (Actions → Artifacts)
- `git tag v1.0.0 && git push --tags` → সাইন্ড APK + GitHub Release
- ওয়েব অ্যাপের কোড: www/index.html

## MySQL গেটওয়ে (Node.js)
    cd server && npm install
    TOKEN=গোপন DB_HOST=localhost DB_USER=root DB_PASS=পাসওয়ার্ড DB_NAME=dbstudio node server.js
অ্যাপের "ডেটা" ট্যাবে সার্ভারের URL (যেমন http://192.168.0.5:3000) ও টোকেন দিন। পুশ করলে MySQL-এ আসল টেবিল তৈরি হয়; কুয়েরি ট্যাবে "MySQL গেটওয়ে" বেছে যেকোনো SQL চালানো যায়।
গেটওয়ে ইন্টারনেটে খুললে HTTPS ও শক্ত টোকেন ব্যবহার করুন।

## নেটিভ SQLite
Android অ্যাপে ডেটা @capacitor-community/sqlite-এ সংরক্ষিত হয়। কুয়েরি ট্যাবে "নেটিভ SQLite" বেছে পূর্ণ SQLite SELECT (GROUP BY, সাবকুয়েরি ইত্যাদি) চালানো যায়।
