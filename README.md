# بوت واتساب ناطعة (مجاني بالكامل)

رد تلقائي على واتساب رقم +966555264277 بدون أي اشتراك شهري - يعمل على Render Free Web Service.

## التشغيل محليًا (اختياري)
```
npm install
cp .env.example .env   # عبّي القيم
npm start
```

## النشر على Render
1. أنشئ New Web Service واربطه بهذا المستودع.
2. Build Command: `npm install`
3. Start Command: `npm start`
4. أضف متغيرات البيئة الأربعة (Environment tab):
   - `WHATSAPP_TOKEN`
   - `WHATSAPP_PHONE_ID`
   - `WHATSAPP_VERIFY_TOKEN` (أي كلمة سر تختارها، مثال: nataa2026verify)
   - `OWNER_WHATSAPP_NUMBER` (رقمك الشخصي بصيغة دولية بدون +)
5. بعد النشر، رابط الويبهوك هو: `https://<اسم-الخدمة>.onrender.com/webhook`
6. بتطبيق Meta Developers (Nataa Business) ← WhatsApp ← Configuration: حط نفس الرابط + نفس Verify Token.

## تعديل الأسئلة الشائعة
كل الردود التلقائية بملف `index.js` داخل مصفوفة `FAQ` - أضف/عدّل أي عنصر بنفس الشكل (keywords + reply) بدون ما تلمس باقي الكود.
