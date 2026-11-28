"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type LoginFormProps = {
  nextPath: string;
};

export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const supabase = createClient();

    if (!supabase) {
      setError("لم يتم ضبط اتصال Supabase. تحقق من متغيرات البيئة.");
      return;
    }

    setLoading(true);

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      setLoading(false);
      setError("بيانات الدخول غير صحيحة. تحقق من البريد وكلمة المرور.");
      return;
    }

    router.replace(nextPath);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="admin-email" className="field-label">
          البريد الإلكتروني
        </label>
        <div className="relative">
          <Mail size={16} className="pointer-events-none absolute right-3 top-3.5 text-obsidian/35" />
          <input
            id="admin-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@venicewondelust.com"
            className="field-input pr-9"
            autoComplete="email"
            dir="ltr"
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="admin-password" className="field-label">
          كلمة المرور
        </label>
        <div className="relative">
          <Lock size={16} className="pointer-events-none absolute right-3 top-3.5 text-obsidian/35" />
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
            className="field-input pr-9"
            autoComplete="current-password"
            dir="ltr"
            required
          />
        </div>
      </div>

      {error ? (
        <p className="rounded-lg border border-crimson/25 bg-crimson/5 px-3 py-2.5 text-xs leading-6 text-crimson">
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={loading} className="btn-primary w-full py-3">
        {loading ? "جارٍ الدخول…" : "دخول لوحة التحكم"}
        <ArrowLeft size={16} />
      </button>
    </form>
  );
}
