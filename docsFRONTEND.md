# Frontend Architecture (Next.js 15 App Router)

## 1. شجرة الملفات (Directory Structure)
```text
src/
├── app/
│   ├── layout.tsx                  # Root RTL layout + IBM Plex Sans Arabic + Navbar/Footer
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
│   │   └── page.tsx                # استعلام العميل عن حالة العربون باستخدام كود الحجز TRV-XXXX
│   └── admin/
│       ├── login/page.tsx          # تسجيل دخول الإدارة
│       ├── page.tsx                # ملخص الحجوزات المعلقة والعروض النشطة
│       ├── programs/page.tsx       # إضافة وتعديل البرامج والعروض + رفع الصور
│       ├── hotels/page.tsx         # إضافة وتعديل الفنادق + رفع الصور
│       ├── bookings/page.tsx       # مراجعة إيصالات العربون وتأكيد الحجوزات
│       └── settings/page.tsx       # تعديل رقم Vodafone Cash وعنوان InstaPay
├── components/
│   ├── ui/
│   │   ├── ImageUploader.tsx       # مكون رفع الصور لـ Supabase Storage مع ضغط ومعاينة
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
### أ. مكون رفع الصور (`src/components/ui/ImageUploader.tsx`)
- يستقبل `bucket: 'tourism-media' | 'payment-receipts'` و `folder: string`.
- يرفع الملف مباشرة إلى Supabase Storage باسم فريد `${folder}/${Date.now()}-${cleanFileName}`.
- يعيد الرابط العام المباشر `publicUrl` ليُحفظ في قاعدة البيانات فوراً.
- يدعم السحب والإفلات (Drag & Drop) مع شريط تقدم واضح ومعاينة الصورة قبل الحفظ.

### ب. نموذج دفع العربون (`src/components/booking/DepositCheckoutForm.tsx`)
- يجلب بيانات التحويل الحية من جدول `payment_settings`.
- يعرض بطاقتي اختيار واضحتين:
  1. **InstaPay:** يعرض `instapay_ipa` ورقم الهاتف المرتبط مع زر نسخ.
  2. **Vodafone Cash:** يعرض `vodafone_cash_number` واسم المستلم مع زر نسخ.
- يتحقق من إدخال `transaction_ref` (رقم العملية) ورفع صورة الإيصال في حاوية `payment-receipts` قبل إرسال سجل الحجز إلى جدول `bookings`.
- بعد الإرسال الناجح، يعرض رقم الحجز `booking_code` وزر مشاركة التفاصيل مباشرة عبر واتساب الشركة.

### ج. لوحة التحكم (`/admin`)
- في صفحة `/admin/programs` و `/admin/hotels`: زر تبديل سريع (Toggle Switch) لتفعيل أو إيقاف حالة العرض (`is_offer`) أو إخفاء الرحلة (`is_active`) وتحديث السعر المخفض لحظياً.
- في صفحة `/admin/bookings`: عرض صورة إيصال الدفع بحجم كامل للمطابقة مع كشف حساب InstaPay أو Vodafone Cash، وعند الضغط على **"تأكيد العربون"** يتم تحديث الحالة إلى `deposit_confirmed`.