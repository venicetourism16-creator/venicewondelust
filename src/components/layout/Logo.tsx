import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  size?: number;
  withWordmark?: boolean;
  href?: string | null;
  tone?: "light" | "dark";
};

export function Logo({ size = 44, withWordmark = true, href = "/", tone = "dark" }: LogoProps) {
  const content = (
    <span className="flex items-center gap-2 sm:gap-3">
      <span
        className="relative block shrink-0 overflow-hidden rounded-full ring-1 ring-gold/50"
        style={{ width: size, height: size }}
      >
        <Image
          src="/logo.svg"
          alt="venicewondelust"
          fill
          priority
          sizes={`${size}px`}
          className="object-cover"
        />
      </span>
      {withWordmark ? (
        <span className="flex flex-col leading-none">
          <span
            className={`text-[12px] font-semibold uppercase tracking-[0.12em] sm:text-[15px] sm:tracking-[0.22em] ${
              tone === "dark" ? "text-white" : "text-obsidian"
            }`}
          >
            venicewondelust
          </span>
          <span className="mt-1 hidden text-[10px] font-medium tracking-[0.3em] text-gold sm:block">
            رحلات وفنادق مصر
          </span>
        </span>
      ) : null}
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link href={href} aria-label="venicewondelust" className="inline-flex">
      {content}
    </Link>
  );
}
