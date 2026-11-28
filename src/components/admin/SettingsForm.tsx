"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/format";

type SettingsState = {
  instapay_ipa: string;
  instapay_phone: string;
  vodafone_cash_number: string;
  account_holder_name: string;
  deposit_instructions_ar: string;
};

const emptySettings: SettingsState = {
  instapay_ipa: "",
  instapay_phone: "",
  vodafone_cash_number: "",
  account_holder_name: "",
  deposit_instructions_ar: "",
};

export function SettingsForm() {
  const [settings, setSettings] = useState<SettingsState>(emptySettings);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      const supabase = createClient();

      if (!supabase) {
        setLoading(false);
        setError("لم يتم ضبط اتصال Supabase.");
        return;
      }

      const { data, error: loadError } = await supabase
        .from("payment_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (loadError || !data) {
        setError("تعذر تحميل بيانات الدفع.");
        setLoading(false);
        return;
      }

      setSettings({
        instapay_ipa: data.instapay_ipa,
        instapay_phone: data.instapay_phone,
        vodafone_cash_number: data.vodafone_cash_number,
        account_holder_name: data.account_holder_name,
        deposit_instructions_ar: data.deposit_instructions_ar,
      });
      setUpdatedAt(data.updated_at);
      setLoading(false);
    }

    void load();
  }, []);

  useEffect(() => {
    if (!saved) {
      return;
    }

    const timer = window.setTimeout(() => setSaved(false), 3200);
    return () => window.clearTimeout(timer);
  }, [saved]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (
      settings.instapay_ipa.trim().length === 0 ||
      settings.vodafone_cash_number.trim().length === 0 ||
      settings.account_holder_name.trim().length === 0
    ) {
      setError("يرجى استكمال بيانات InstaPay و Vodafone Cash واسم المستلم.");
      return;
    }

    const supabase = createClient();

    if (!supabase) {
      setError("لم يتم ضبط اتصال Supabase.");
      return;
    }

    setSaving(true);

    const { data, error: updateError } = await supabase
      .from("payment_settings")
      .update({
        instapay_ipa: settings.instapay_ipa.trim(),
        instapay_phone: settings.instapay_phone.trim(),
        vodafone_cash_number: settings.vodafone_cash_number.trim(),
        account_holder_name: settings.account_holder_name.trim(),
        deposit_instructions_ar: settings.deposit_instructions_ar.trim(),
      })
      .eq("id", 1)
      .select("updated_at")
      .single();

    setSaving(false);

    if (updateError || !data) {
      setError("تعذر حفظ البيانات. تحقق من الصلاحيات وحاول مرة أخرى.");
      return;
    }

    setUpdatedAt(data.updated_at);
    setSaved(true);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-obsidian/10 bg-white py-16 text-sm text-obsidian/50">
        <Loader2 size={17} className="animate-spin" />
        جارٍ تحميل بيانات الدفع…
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {saved ? (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={15} />
          تم حفظ بيانات الدفع وتحديثها في الموقع.
        </div>
      ) : null}

      <div className="rounded-xl border border-obsidian/10 bg-white p-6 shadow-card">
        <h2 className="text-sm font-semibold text-obsidian">InstaPay</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="instapay-ipa" className="field-label">
              عنوان InstaPay (IPA)
            </label>
            <input
              id="instapay-ipa"
              type="text"
              value={settings.instapay_ipa}
              onChange={(event) => setSettings({ ...settings, instapay_ipa: event.target.value })}
              className="field-input"
              dir="ltr"
              placeholder="company@instapay"
              required
            />
          </div>

          <div>
            <label htmlFor="instapay-phone" className="field-label">
              رقم الهاتف المرتبط
            </label>
            <input
              id="instapay-phone"
              type="tel"
              value={settings.instapay_phone}
              onChange={(event) => setSettings({ ...settings, instapay_phone: event.target.value })}
              className="field-input price-figure"
              dir="ltr"
              required
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-obsidian/10 bg-white p-6 shadow-card">
        <h2 className="text-sm font-semibold text-obsidian">Vodafone Cash</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="vodafone-number" className="field-label">
              رقم المحفظة
            </label>
            <input
              id="vodafone-number"
              type="tel"
              value={settings.vodafone_cash_number}
              onChange={(event) =>
                setSettings({ ...settings, vodafone_cash_number: event.target.value })
              }
              className="field-input price-figure"
              dir="ltr"
              required
            />
          </div>

          <div>
            <label htmlFor="account-holder" className="field-label">
              اسم المستلم
            </label>
            <input
              id="account-holder"
              type="text"
              value={settings.account_holder_name}
              onChange={(event) =>
                setSettings({ ...settings, account_holder_name: event.target.value })
              }
              className="field-input"
              required
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-obsidian/10 bg-white p-6 shadow-card">
        <h2 className="text-sm font-semibold text-obsidian">تعليمات الدفع</h2>
        <div className="mt-4">
          <label htmlFor="deposit-instructions" className="field-label">
            النص الظاهر للعميل في صفحة الحجز
          </label>
          <textarea
            id="deposit-instructions"
            value={settings.deposit_instructions_ar}
            onChange={(event) =>
              setSettings({ ...settings, deposit_instructions_ar: event.target.value })
            }
            rows={4}
            className="field-input resize-y"
            required
          />
        </div>
      </div>

      {error ? (
        <p className="rounded-lg border border-crimson/25 bg-crimson/5 px-3 py-2.5 text-xs leading-6 text-crimson">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-obsidian/45">
          آخر تحديث: {updatedAt ? formatDate(updatedAt) : "—"}
        </p>
        <button type="submit" disabled={saving} className="btn-primary">
          <Save size={15} />
          {saving ? "جارٍ الحفظ…" : "حفظ بيانات الدفع"}
        </button>
      </div>
    </form>
  );
}
