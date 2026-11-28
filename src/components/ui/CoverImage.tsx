import Image from "next/image";

type CoverImageProps = {
  src: string | null | undefined;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

export function CoverImage({ src, alt, sizes, priority = false, className }: CoverImageProps) {
  if (!src) {
    return (
      <div
        className={`absolute inset-0 flex items-center justify-center bg-charcoal ${className ?? ""}`}
        aria-label={alt}
        role="img"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(200,155,60,0.22),transparent_55%),radial-gradient(circle_at_75%_80%,rgba(200,155,60,0.12),transparent_50%)]" />
        <div className="absolute inset-4 border border-gold/20" />
        <span className="relative text-5xl font-semibold text-gold/35">
          {alt.trim().charAt(0)}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-cover ${className ?? ""}`}
    />
  );
}
