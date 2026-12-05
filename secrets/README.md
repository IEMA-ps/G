# secrets

ملفات هنا مشفّرة، ومفتاحها في الـvault بس. ممنوع تحط أي كلمة سر في الريبو.

## `alababk-release.keystore.enc`
مفتاح توقيع تطبيق أندرويد (`com.alababk.app`) — نسخة مشفّرة من الـkeystore.

فك التشفير (هيسألك على كلمة السر، وهي محفوظة في الـvault باسم «3alababk APK signing keystore — encryption password»):

```
openssl enc -d -aes-256-cbc -pbkdf2 -in secrets/alababk-release.keystore.enc -out alababk-release.keystore
```

بعد فك التشفير: `alababk-release.keystore` بيفتح بنفس كلمة السر دي، والـalias هو `alababk`.

بصمة الشهادة (SHA-256) اللي لازم تطابق اللي في `.well-known/assetlinks.json`:

```
55:78:55:70:77:46:5F:21:D5:40:31:FE:A6:76:BB:4A:8F:48:28:9C:FC:99:5A:A0:4A:3D:C8:94:FA:98:44:C9
```
