"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

type AdminModalProps = {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
};

export function AdminModal({ open, title, description, onClose, children, wide }: AdminModalProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-obsidian/60 p-4 backdrop-blur-sm sm:p-8">
      <div
        className={`relative my-4 w-full rounded-xl border border-obsidian/10 bg-white shadow-panel ${
          wide ? "max-w-4xl" : "max-w-2xl"
        }`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 rounded-t-xl border-b border-obsidian/10 bg-white px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-obsidian">{title}</h2>
            {description ? <p className="mt-1 text-xs text-obsidian/50">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-obsidian/15 text-obsidian/60 transition hover:border-obsidian/30 hover:text-obsidian"
            aria-label="إغلاق"
          >
            <X size={17} />
          </button>
        </div>

        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  );
}
