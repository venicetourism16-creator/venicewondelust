import { Star } from "lucide-react";

type StarRatingProps = {
  stars: number;
  size?: number;
};

export function StarRating({ stars, size = 14 }: StarRatingProps) {
  const filled = Math.max(0, Math.min(5, Math.round(stars)));

  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${filled} نجوم`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          size={size}
          className={index < filled ? "fill-gold text-gold" : "text-obsidian/20"}
        />
      ))}
    </span>
  );
}
