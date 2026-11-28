"use client";

import { AlertTriangle } from "lucide-react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy?: boolean;
};

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "تأكيد الحذف",
  onConfirm,
  onCancel,
  busy,
}: ConfirmDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-obsidian/10 bg-white p-6 shadow-panel">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-crimson/10 text-crimson">
          <AlertTriangle size={20} />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-obsidian">{title}</h2>
        <p className="mt-2 text-sm leading-7 text-obsidian/60">{message}</p>

        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onConfirm} disabled={busy} className="btn-primary flex-1">
            {busy ? "جارٍ التنفيذ…" : confirmLabel}
          </button>
          <button type="button" onClick={onCancel} className="btn-outline flex-1">
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
}
