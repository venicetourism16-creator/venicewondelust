# venicewondelust

وكالة سياحة وحجوزات مصرية مبنية على Next.js 15 و Supabase، تشمل المحافظات والفنادق والبرامج
السياحية والعروض، مع نظام حجز بعربون عبر InstaPay و Vodafone Cash ولوحة تحكم إدارية.

## التشغيل المحلي

```bash
npm install
npm run dev
```

## متغيرات البيئة

انسخ `.env.local.example` إلى `.env.local` وأضف:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

## قاعدة البيانات

```bash
supabase link --project-ref <project-ref>
supabase db push
supabase gen types typescript --linked > src/types/database.types.ts
```

## النشر

```bash
vercel link
vercel --prod
```
