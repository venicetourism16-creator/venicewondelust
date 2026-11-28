# AGENTS.md — قواعد الهندسة والتنفيذ الصارمة للمشروع

## 1. الهوية التقنية للمشروع
- **نوع المشروع:** منصة سياحة وحجوزات متكاملة (محافظات، فنادق، برامج سياحية، عروض، ونظام حجز بعربون عبر InstaPay و Vodafone Cash).
- **المكدس التقني (Tech Stack):**
  - **Frontend:** Next.js 15 (App Router), TypeScript (Strict Mode), Tailwind CSS, Lucide Icons (للايقونات الوظيفية فقط).
  - **Backend & Database:** Supabase (PostgreSQL, Auth, Storage, RLS, SQL Migrations).
  - **Deployment & Version Control:** GitHub CLI (`gh`), Supabase CLI (`supabase`), Vercel CLI (`vercel`).

## 2. قواعد منع آثار الـ AI والبيانات الوهمية (Zero AI Footprint Policy)
يُمنع منعاً باتاً على OpenCode القيام بأي مما يلي:
1. **منع التعليقات التوضيحية المولدة بالذكاء الاصطناعي:** لا تكتب تعليقات مثل `// TODO:`, `// AI generated`, `// Fetch data here`, `// Helper function to...`. الكود يجب أن يكون واضحاً بذاته عبر تسمية المتغيرات والدوال بدقة.
2. **منع البيانات الوهمية (Zero Mock Data):** لا تنشئ ملفات `mock.ts` أو مصفوفات ثابتة للفنادق أو الرحلات أو آراء العملاء. جميع البيانات تُجلب حصرياً من قاعدة بيانات Supabase.
3. **منع القوالب البصرية المستهلكة:** يُمنع استخدام تدرجات البنفسجي/الأزرق النيونية، أو البطاقات العائمة المبالغ فيها، أو عدادات الإحصائيات الوهمية (`+500 عميل سعيد`).
4. **الأمان والأنواع:** يُمنع استخدام `any` في TypeScript. يجب توليد أنواع قاعدة البيانات تلقائياً عبر أمر `supabase gen types typescript` في ملف `src/types/database.types.ts`.

## 3. إلزامية إعداد Supabase بالكامل (Full Supabase Provisioning)
عند بناء الـ Backend، يجب على OpenCode تنفيذ جميع مكونات Supabase عبر ملفات SQL Migrations في `supabase/migrations/` دون ترك أي خطوة يدوية ناقصة:
- إنشاء الجداول والعلاقات والفهارس (Indexes).
- تفعيل Row Level Security (RLS) على **كل** جدول مع كتابة سياسات القراءة للزوار والكتابة/التعديل للأدمن فقط.
- إنشاء حاويات التخزين (Storage Buckets) عبر SQL (`storage.buckets`) وكتابة سياسات الوصول (`storage.objects`) لرفع صور الرحلات وإيصالات الدفع.
- إنشاء الدوال والـ Triggers لتوليد كود الحجز التلقائي (`booking_code`) وتحديث التوقيت (`updated_at`).
- إدخال البيانات الأساسية الثابتة فقط (Seed) للمحافظات الـ 6 والمدن التابعة لها وإعدادات الدفع الافتراضية.

## 4. ترتيب التنفيذ الإلزامي
1. قراءة `docs/BACKEND.md` وتنفيذ ملف الـ Migration وتشغيله على Supabase عبر CLI وتوليد ملف الـ Types.
2. قراءة `docs/UI_UX.md` وتأسيس ملفات التصميم (`globals.css`, `tailwind.config.ts`, والخطوط العربية RTL).
3. قراءة `docs/FRONTEND.md` وبناء الصفحات العامة ولوحة تحكم الأدمن ونظام الحجز ودفع العربون.
4. قراءة `docs/DEPLOYMENT_CLI.md` وربط المستودع بـ GitHub والنشر على Vercel مع حقن متغيرات البيئة عبر CLI.