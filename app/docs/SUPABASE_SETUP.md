# إعداد Supabase لمنصة MASAR (مرة واحدة)

كل الخطوات من لوحة Supabase، من غير أي سيرفر عندك. مفيش أي مفتاح بيتكتب في الكود أو في الشات.

1. اعمل مشروع جديد على الخطة المجانية.
2. افتح SQL Editor والصق محتوى `supabase/migrations/0001_init.sql` ونفّذه.
3. من Project Settings > API انسخ **Project URL** و **anon (publishable) key** في ملف `.env` (انسخه من `.env.example`):
   `VITE_SUPABASE_URL` و `VITE_SUPABASE_ANON_KEY`. الاتنين عامين بالتصميم، والحماية من RLS.
   **ممنوع** تحط `service_role` في `.env` أو في أي ملف في المشروع.
4. Authentication > Providers: فعّل **Email** وفعّل **Confirm email**، وفعّل **Google** (محتاج OAuth client من Google Cloud Console، والـ client secret بيتحط في لوحة Supabase بس).
5. Authentication > URL Configuration: حط عنوان الموقع في **Site URL**، وضيف في **Redirect URLs** عنوان الموقع و `/reset-password` (وعنوان التطوير `http://localhost:5173`).
6. Authentication > Rate Limits وSign In / Providers: خلي حدود المحاولات على الإعدادات الافتراضية أو أقل، وخلي الحد الأدنى للباسورد 8 على الأقل.
7. شغّل `npm install` (بيضيف `@supabase/supabase-js` ويحدّث الـ lockfile) ثم `npm run check:secrets`.

## اختبار يدوي بعد الإعداد (محتاج حسابين تجريبيين)
- سجّل بإيميل وباسورد، وأكد من الرسالة، وتأكد إن صف اتعمل في `profiles` باسمك.
- سجّل دخول بجوجل بنفس الإيميل: المفروض يدخل على نفس الحساب (Supabase بيربط الهويات لنفس الإيميل المؤكد). لو عمل حساب تاني، ابلغني قبل المرحلة 4.
- بحساب A احفظ صف في `card_progress`. بحساب B حاول تقراه أو تعدله (من console المتصفح): لازم يرجع صفر صفوف.
- حاول تدخل `card_id` غلط (مسافات أو علامات): لازم يترفض.
- بدون تسجيل دخول (anon) جرّب تقرا `card_progress` و `profiles`: لازم يرجع خطأ صلاحيات.

## اللي مش متنفذ لحد الآن
ملف SQL ما اتجرّبش على قاعدة فعلية (مفيش Postgres ولا network عندي)، فنفّذه واقرا أي خطأ يظهر وابعتهولي.
