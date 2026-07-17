# صفحتي — منصة بناء صفحات شخصية

## التشغيل محليًا
```bash
npm install
npm start
```
ثم افتح http://localhost:3000

## البنية
- `server/index.js` — خادم Express (نقاط API + تقديم الصفحات العامة)
- `server/db.js` — قاعدة بيانات SQLite (مدمجة في Node.js 22+، بدون تثبيت إضافي)
- `server/render.js` — يحوّل بيانات الصفحة المخزنة إلى HTML عام يُعرض على sitename.com/username
- `public/index.html` — لوحة تحكم البناء (السحب والإفلات) وتتصل بالـ API

## نقاط API
| الطلب | الوصف |
|---|---|
| GET `/api/availability/:username` | التحقق من توفر اسم الصفحة |
| POST `/api/pages` | إنشاء صفحة جديدة `{username, editKey, profile, theme, blocks}` |
| PUT `/api/pages/:username` | تحديث صفحة (يتطلب `editKey` الصحيح) |
| GET `/api/pages/:username/edit?editKey=...` | جلب بيانات الصفحة للتعديل |
| GET `/:username` | عرض الصفحة العامة المنشورة |

## النشر (اختر واحدًا)
- **Railway / Render**: ادفع المستودع، عيّن `Start Command` إلى `npm start`، لا حاجة لقاعدة بيانات خارجية لأن SQLite ملف محلي (لكن على Render المجاني الملف يُمسح عند إعادة النشر — استخدم Persistent Disk أو انتقل لاحقًا إلى Postgres).
- **VPS (Hetzner/DigitalOcean)**: `git clone` ثم `npm install && npm start`، وضعه خلف Nginx + PM2 للاستمرارية.
- ربط نطاق مخصص: وجّه DNS للخادم واستخدم Nginx/Caddy لشهادة SSL تلقائية.

## نقاط يجب تطويرها قبل الإنتاج الفعلي
1. **تجزئة (hash) رمز التعديل** بدل تخزينه نصًا صريحًا (مثل bcrypt).
2. **نظام حسابات مستخدمين حقيقي** (بريد + كلمة مرور أو OAuth) بدل الاعتماد على "رمز تعديل" فقط.
3. **رفع صور فعلي** (حاليًا الصور تُدخل كرابط URL فقط) عبر تخزين سحابي (S3 أو مشابه).
4. **الترحيل من SQLite إلى Postgres** عند الحاجة لتوسّع (أكثر من عشرات آلاف الصفحات أو تعدد خوادم).
5. **حماية من إساءة الاستخدام**: تحديد معدل الطلبات (rate limiting)، تحقق من صحة الروابط، حماية CAPTCHA عند التسجيل.
