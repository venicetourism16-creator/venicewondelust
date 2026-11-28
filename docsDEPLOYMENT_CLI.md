# CLI Setup & Deployment Workflow (Supabase + GitHub + Vercel)

يجب تنفيذ جميع الأوامر التالية بالترتيب من خلال الـ Terminal:

## 1. تهيئة المشروع وتثبيت الحزم
```bash
npx create-next-app@latest tourism-platform --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd tourism-platform
npm install @supabase/supabase-js @supabase/ssr lucide-react
```

## 2. تهيئة وربط Supabase بالكامل عبر CLI
```bash
# تسجيل الدخول وربط المشروع السحابي
supabase login
supabase init
supabase link --project-ref <YOUR_SUPABASE_PROJECT_REF>

# دفع ملف الـ Migration لإنشاء الجداول والـ RLS والـ Storage Buckets والـ Seed
supabase db push

# توليد ملف الأنواع TypeScript تلقائياً من قاعدة البيانات
mkdir -p src/types
supabase gen types typescript --linked > src/types/database.types.ts
```

## 3. إنشاء مستخدم الأدمن في Supabase
يتم إنشاء حساب المدير الأول عبر Supabase Auth CLI أو لوحة التحكم ليتمكن من تسجيل الدخول إلى `/admin`:
```bash
# استخراج مفاتيح المشروع لوضعها في .env.local
supabase status
```
أنشئ ملف `.env.local` يحتوي على:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<YOUR_PROJECT_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<YOUR_ANON_KEY>
```

## 4. رفع الكود على GitHub عبر GitHub CLI
```bash
git init
git add .
git commit -m "feat: initialize tourism platform with supabase and deposit checkout"
gh auth status
gh repo create tourism-platform --private --source=. --remote=origin --push
```

## 5. النشر على Vercel وربط متغيرات البيئة عبر Vercel CLI
```bash
vercel login
vercel link --yes

# إضافة متغيرات البيئة إلى Vercel Production & Preview
printf "%s" "https://<YOUR_PROJECT_REF>.supabase.co" | vercel env add NEXT_PUBLIC_SUPABASE_URL production
printf "%s" "<YOUR_ANON_KEY>" | vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production

# النشر النهائي للإنتاج
vercel --prod
```