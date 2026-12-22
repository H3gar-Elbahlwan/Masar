# إعداد Supabase لمنصة MASAR، خطوة بخطوة

كله من لوحة Supabase على الخطة المجانية، وبدون أي سيرفر عندك. مفيش مفتاح بيتكتب في الكود أو في الشات.
**ملحوظة:** الخطوات دي ما اتجرّبتش على مشروع حقيقي. لو أي خطوة اختلفت عن اللي هتشوفه في اللوحة، ابعتلي الفرق.

## 1. إنشاء المشروع
1. ادخل على supabase.com وسجّل دخول، واضغط **New project**.
2. اكتب اسم المشروع واختار كلمة سر لقاعدة البيانات (احتفظ بيها، مش هنستخدمها في الكود) واختار أقرب Region.
3. استنى لحد ما المشروع يجهز.

## 2. إنشاء الجداول
1. من القائمة الجانبية افتح **SQL Editor** ثم **New query**.
2. افتح الملف `supabase/migrations/0001_init.sql` من المشروع، انسخ كل محتواه والصقه، واضغط **Run**.
3. لازم يظهر نجاح من غير أخطاء. بعدها نفّذ بنفس الطريقة الملف `supabase/migrations/0002_saved_opportunities.sql` (الفرص المحفوظة)، ثم الملف `supabase/migrations/0003_opportunities.sql` (جدول الفرص وبياناته الـ13 وصلاحياته). افتح **Table Editor** وتأكد إن فيه `profiles` و`card_progress` و`admin_users` و`saved_opportunities` و`opportunities`، وإن كل واحد عليه علامة RLS enabled. لو ظهر خطأ، ابعتلي نصه.

## 3. مفاتيح الاتصال في `.env`
1. انسخ `.env.example` باسم `.env` في فولدر المشروع.
2. من **Project Settings > API** انسخ **Project URL** وحطه في `VITE_SUPABASE_URL`.
3. انسخ **anon / publishable key** وحطه في `VITE_SUPABASE_ANON_KEY`. الاتنين عامين بالتصميم، والحماية من RLS.
4. **ممنوع** تنسخ `service_role` أو أي secret key في `.env` أو أي ملف. ولا تبعتها في أي شات.
5. اتأكد إن `.env` مش بيتضاف لـ git (اتضاف في `.gitignore`).

## 4. تسجيل الدخول بإيميل وباسورد
1. **Authentication > Providers > Email**: خليه Enabled وفعّل **Confirm email**.
2. **Authentication > Sign In / Providers** (أو Policies حسب نسخة اللوحة): خلي الحد الأدنى للباسورد 8 أو أكتر.
3. بعد كده لو عايز رسايل التأكيد توصل بعدد كبير، اضبط SMTP خاص بيك من **Authentication > SMTP Settings** (الخدمة الافتراضية ليها حد منخفض للرسايل).

## 5. تسجيل الدخول بجوجل
1. من Google Cloud Console اعمل مشروع، ثم **APIs & Services > OAuth consent screen** واكمل البيانات الأساسية.
2. **Credentials > Create credentials > OAuth client ID** نوع **Web application**.
3. في **Authorized redirect URIs** حط الرابط اللي بتديك إياه Supabase في **Authentication > Providers > Google** (شكله `https://<project>.supabase.co/auth/v1/callback`).
4. انسخ **Client ID** و**Client Secret** من جوجل وحطهم في صفحة Google provider في Supabase وفعّله. الـ secret بيتحط في لوحة Supabase فقط.

## 6. روابط الرجوع
**Authentication > URL Configuration**:
- **Site URL**: عنوان الموقع بعد النشر (أو `http://localhost:5173` وأنت بتجرب).
- **Redirect URLs**: ضيف عنوان الموقع وعنوان `/reset-password` عليه، وعنوان التجربة المحلية `http://localhost:5173` و`http://localhost:5173/reset-password`.

## 7. تشغيل المشروع
```
npm install
npm run typecheck
npm run build
npm run check:secrets
npm run dev
```
من غير `.env` المشروع بيشتغل برضه: التصفح مفتوح والتقدم بيتحفظ على الجهاز بس.

## 8. اختبار يدوي (حسابين تجريبيين A و B)
1. **تسجيل بإيميل:** سجّل حساب A، أكد من رسالة الإيميل، وادخل. تأكد إن صف اتعمل في `profiles` باسمك.
2. **جوجل بنفس الإيميل:** اخرج وادخل بجوجل بنفس الإيميل. المفروض يدخل على نفس الحساب. لو اتعمل حساب تاني، ابلغني.
3. **حفظ التقدم:** افتح كارت واضغط "خلصت الكارت". حدّث الصفحة وادخل من متصفح تاني بنفس الحساب: لازم يظهر منجز. شوف الصف في `card_progress`.
4. **التقدم قبل الحساب:** من غير تسجيل، خلص كارت (بيتحفظ على الجهاز)، وبعدين سجّل دخول: لازم الكارت يفضل منجز ويتنقل للحساب.
5. **عزل البيانات:** بحساب B جرّب تقرا أو تعدّل صفوف A من console المتصفح: لازم يرجع صفر صفوف أو خطأ.
6. **بدون تسجيل (anon):** جرّب تقرا `card_progress` و`profiles` بالمفتاح العام بدون جلسة: لازم يتمنع.
7. **إدخال غلط:** جرّب `card_id` فيه مسافات أو علامات: لازم يترفض.
8. **نسيت الباسورد:** اطلب الرابط، افتحه، غيّر الباسورد وادخل بالجديد.

## تعيين أدمن (لصفحة إدارة الفرص)
بعد ما تسجل حسابك، نفّذ في SQL Editor (غيّر الإيميل):
```
insert into public.admin_users (user_id) select id from auth.users where email = 'your-email@example.com';
```
بعدها تظهر "الإدارة" في القايمة الجانبية، وتقدر تضيف وتعدّل وتمسح الفرص من `/admin/opportunities`. غير الأدمن يقدر يقرا الفرص بس، والمنع من الكتابة بتفرضه قاعدة البيانات (RLS) مش الواجهة.
اختبر: بحساب مش أدمن جرّب إضافة صف من console المتصفح: لازم يترفض.

## ملاحظة عن الـ grant على card_progress
الـ grant اللي في `0001_init.sql` (`grant update (user_id, card_id) on public.card_progress to authenticated;`) اتراجع بإيد صاحب المشروع على المشروع الحقيقي، وحفظ التقدم اشتغل بعده. ده تأكيد يدوي، مش اختبار آلي في المشروع.
