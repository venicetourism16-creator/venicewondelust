# CLI Setup & Deployment Workflow — venicewondelust

يجب تنفيذ جميع الأوامر التالية بالترتيب من خلال الـ Terminal داخل مجلد المشروع:

## 1. تهيئة المشروع وتأمين الشعار والأيقونة
```bash
# إنشاء مشروع Next.js داخل مجلد مؤقت أو مباشرة مع الحفاظ على logo.svg و icon.svg و AGENTS.md و docs/
npx create-next-app@latest temp-app --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --yes
cp -rn temp-app/* temp-app/.* . 2>/dev/null || true
rm -rf temp-app

# نسخ الشعار والأيقونة إلى مسارات Next.js المعتمدة مع الإبقاء على النسخ الأصلية في الجذر
mkdir -p public src/app
cp logo.svg public/logo.svg
cp icon.svg public/icon.svg
cp icon.svg src/app/icon.svg

# تثبيت حزم Supabase والأيقونات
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

## 3. إعداد متغيرات البيئة المحلية (`.env.local`)
```bash
supabase status
```
أنشئ ملف `.env.local` يحتوي على:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<YOUR_PROJECT_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<YOUR_ANON_KEY>
```

## 4. رفع الكود على GitHub عبر GitHub CLI باسم `venicewondelust`
```bash
git init
git add .
git commit -m "feat: initialize venicewondelust tourism platform with supabase and deposit checkout"
gh auth status
gh repo create venicewondelust --private --source=. --remote=origin --push
```

## 5. النشر على Vercel وربط متغيرات البيئة عبر Vercel CLI باسم `venicewondelust`
```bash
vercel login
vercel link --yes --project venicewondelust

# إضافة متغيرات البيئة إلى Vercel Production
printf "%s" "https://<YOUR_PROJECT_REF>.supabase.co" | vercel env add NEXT_PUBLIC_SUPABASE_URL production
printf "%s" "<YOUR_ANON_KEY>" | vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production

# النشر النهائي للإنتاج
vercel --prod
```