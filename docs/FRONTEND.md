# Frontend Architecture — venicewondelust (Next.js 15 App Router)

## 1. شجرة الملفات (Directory Structure)
```text
public/
├── logo.svg                        # الشعار الرسمي المنسوخ من الجذر
└── icon.svg                        # الأيقونة الرسمية المنسوخة من الجذر
src/
├── app/
│   ├── icon.svg                    # أيقونة Favicon تلقائية لـ Next.js App Router
│   ├── layout.tsx                  # Root RTL layout + IBM Plex Sans Arabic + Navbar/Footer بشعار venicewondelust
│   ├── page.tsx                    # الصفحة الرئيسية (المحافظات الـ 6 + العروض المتاحة)
│   ├── governorates/
│   │   └── [slug]/
│   │       └── page.tsx            # صفحة المحافظة: فلتر المدن + تبويب الفنادق + تبويب البرامج
│   ├── offers/
│   │   └── page.tsx                # جميع العروض السياحية النشطة
│   ├── booking/
│   │   └── [type]/[slug]/
│   │       └── page.tsx            # صفحة تفاصيل الحجز ودفع العربون (InstaPay / Vodafone Cash)
│   ├── track/
│   │   └── page.tsx                # استعلام العميل عن حالة العربون باستخدام كود الحجز VWL-XXXX
│   └── admin/
│       ├── login/page.tsx          # تسجيل دخول الإدارة بشعار venicewondelust
│       ├── page.tsx                # ملخص الحجوزات المعلقة والعروض النشطة
│       ├── programs/page.tsx       # إضافة وتعديل البرامج والعروض + رفع الصور
│       ├── hotels/page.tsx         # إضافة وتعديل الفنادق + رفع الصور
│       ├── bookings/page.tsx       # مراجعة إيصالات العربون وتأكيد الحجوزات
│       └── settings/page.tsx       # تعديل رقم Vodafone Cash وعنوان InstaPay
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx              # يستخدم /logo.svg + روابط المحافظات والعروض وتتبع الحجز
│   │   └── Footer.tsx              # يستخدم /logo.svg + بيانات التواصل السريع
│   ├── ui/
│   │   ├── ImageUploader.tsx       # مكون رفع الصور لـ Supabase Storage مع معاينة فورية
│   │   └── CopyButton.tsx          # نسخ رقم المحفظة أو عنوان InstaPay بضغطة واحدة
│   ├── booking/
│   │   └── DepositCheckoutForm.tsx # نموذج حساب العربون + اختيار وسيلة الدفع + رفع الإيصال
│   └── governorates/
│       └── GovernorateTabs.tsx     # التبديل الفوري بين المدن والفنادق والبرامج
├── lib/
│   └── supabase/
│       ├── client.ts               # Browser Supabase Client
│       ├── server.ts               # Server Component Supabase Client
│       └── middleware.ts           # حماية مسارات /admin
└── types/
    └── database.types.ts           # الأنواع المولدة من Supabase CLI
```

## 2. مواصفات المكونات الحرجة
### أ. دمج الشعار والأيقونة (`Navbar.tsx`, `Footer.tsx`, `layout.tsx`)
- في `next.config.ts`: السماح بتحميل الصور من نطاق مشروع Supabase (`*.supabase.co`).
- في `Navbar.tsx`: عرض الشعار `/logo.svg` كرابط للعودة للصفحة الرئيسية مع `priority`.
- في `layout.tsx`: ضبط `title: 'venicewondelust | رحلات وفنادق مصر'` ووصف واضح باللغة العربية.

### ب. مكون رفع الصور (`src/components/ui/ImageUploader.tsx`)
- يستقبل `bucket: 'tourism-media' | 'payment-receipts'` و `folder: string`.
- يرفع الملف مباشرة إلى Supabase Storage باسم فريد `${folder}/${Date.now()}-${cleanFileName}`.
- يعيد الرابط العام المباشر `publicUrl` ليُحفظ في قاعدة البيانات فوراً.
- يدعم السحب والإفلات (Drag & Drop) مع شريط تقدم واضح ومعاينة الصورة قبل الحفظ.

### ج. نموذج دفع العربون (`src/components/booking/DepositCheckoutForm.tsx`)
- يجلب بيانات التحويل الحية من جدول `payment_settings`.
- يعرض بطاقتي اختيار واضحتين:
  1. **InstaPay:** يعرض `instapay_ipa` ورقم الهاتف المرتبط مع زر نسخ.
  2. **Vodafone Cash:** يعرض `vodafone_cash_number` واسم المستلم مع زر نسخ.
- يتحقق من إدخال `transaction_ref` (رقم العملية) ورفع صورة الإيصال في حاوية `payment-receipts` قبل إرسال سجل الحجز إلى جدول `bookings`.
- بعد الإرسال الناجح، يعرض بطاقة قسيمة الحجز المبدئية بشعار `/logo.svg` وكود الحجز `VWL-2026-XXXXXX`.