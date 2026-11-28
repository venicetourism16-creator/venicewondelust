"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, UploadCloud, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cleanFileName } from "@/lib/slug";

type BucketName = "tourism-media" | "payment-receipts";

type ImageUploaderProps = {
  bucket: BucketName;
  folder: string;
  value?: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  hint?: string;
  compact?: boolean;
};

const bucketLimits: Record<BucketName, number> = {
  "tourism-media": 10 * 1024 * 1024,
  "payment-receipts": 5 * 1024 * 1024,
};

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

export function ImageUploader({
  bucket,
  folder,
  value,
  onChange,
  label = "صورة",
  hint,
  compact = false,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(value ?? null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  async function uploadFile(file: File) {
    setError(null);

    if (!allowedTypes.includes(file.type)) {
      setError("الصيغة المدعومة: JPG أو PNG أو WEBP.");
      return;
    }

    if (file.size > bucketLimits[bucket]) {
      setError(`الحد الأقصى لحجم الصورة ${Math.round(bucketLimits[bucket] / 1024 / 1024)} ميجابايت.`);
      return;
    }

    const supabase = createClient();

    if (!supabase) {
      setError("لم يتم ضبط اتصال Supabase.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreview(localPreview);
    setUploading(true);
    setProgress(12);

    const path = `${folder}/${Date.now()}-${cleanFileName(file.name)}`;

    const progressTimer = window.setInterval(() => {
      setProgress((current) => (current < 85 ? current + 6 : current));
    }, 220);

    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
      cacheControl: "31536000",
      upsert: false,
      contentType: file.type,
    });

    window.clearInterval(progressTimer);

    if (uploadError) {
      setUploading(false);
      setProgress(0);
      setError("تعذر رفع الصورة. تحقق من الاتصال وحاول مرة أخرى.");
      setPreview(value ?? null);
      URL.revokeObjectURL(localPreview);
      return;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    setProgress(100);
    setUploading(false);
    setPreview(data.publicUrl);
    onChange(data.publicUrl);
    URL.revokeObjectURL(localPreview);
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];

    if (file) {
      void uploadFile(file);
    }
  }

  function clearImage() {
    setPreview(null);
    setProgress(0);
    setError(null);
    onChange(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium text-obsidian/80">{label}</span>
        {preview ? (
          <button
            type="button"
            onClick={clearImage}
            className="inline-flex items-center gap-1 text-xs font-medium text-crimson hover:text-crimson-dark"
          >
            <X size={13} />
            إزالة
          </button>
        ) : null}
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
        className={`relative flex w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed transition ${
          dragging ? "border-gold bg-gold/10" : "border-obsidian/25 bg-ivory hover:border-gold/60"
        } ${compact ? "h-28" : "h-40"}`}
        style={
          preview
            ? {
                backgroundImage: `url(${preview})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      >
        {preview ? (
          <div className="absolute inset-0 flex items-center justify-center bg-obsidian/45 opacity-0 transition hover:opacity-100">
            <span className="rounded-md bg-white/90 px-3 py-1.5 text-xs font-semibold text-obsidian">
              تغيير الصورة
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-4 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-gold shadow-sm">
              {uploading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : dragging ? (
                <UploadCloud size={18} />
              ) : (
                <ImagePlus size={18} />
              )}
            </span>
            <p className="text-xs font-medium text-obsidian/65">
              اسحب الصورة هنا أو اضغط للاختيار
            </p>
            <p className="text-[11px] text-obsidian/40">
              {hint ?? "JPG أو PNG أو WEBP"}
            </p>
          </div>
        )}

        {uploading ? (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-obsidian/10">
            <div
              className="h-full bg-gold transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={allowedTypes.join(",")}
        className="hidden"
        onChange={(event) => handleFiles(event.target.files)}
      />

      {error ? <p className="mt-1.5 text-xs text-crimson">{error}</p> : null}
    </div>
  );
}
