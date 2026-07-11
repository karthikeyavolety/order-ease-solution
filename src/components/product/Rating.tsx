import { Star } from "lucide-react";

export function Rating({ value, size = 14, className = "" }: { value: number; size?: number; className?: string }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`Rating ${value} of 5`}>
      {stars.map((s) => (
        <Star key={s} width={size} height={size} className={s <= Math.round(value) ? "fill-warning text-warning" : "text-muted-foreground/40"} />
      ))}
    </div>
  );
}
