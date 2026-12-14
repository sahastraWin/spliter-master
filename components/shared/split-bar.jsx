import { cn } from "@/lib/utils";

const FILLS = [
  "bg-primary",
  "bg-primary/65",
  "bg-primary/45",
  "bg-primary/30",
  "bg-primary/20",
];

/**
 * Splitr's signature: one bar, cut on the diagonal into proportional shares.
 * `segments` is [{ key, value, className? }].
 */
export function SplitBar({ segments, className, label }) {
  const visible = segments.filter((segment) => segment.value > 0);

  return (
    <div
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn("flex h-3 overflow-hidden rounded-full", className)}
    >
      {visible.length === 0 && <span className="flex-1 bg-muted" />}
      {visible.map((segment, index) => (
        <span
          key={segment.key}
          className={cn(
            "min-w-3 transition-[flex-grow] duration-300",
            segment.className ?? FILLS[index % FILLS.length]
          )}
          style={{
            flexGrow: segment.value,
            flexBasis: 0,
            // Slant the inner edges only, so the outer ends stay rounded.
            clipPath: `polygon(${index ? "7px" : "0"} 0, 100% 0, ${
              index < visible.length - 1 ? "calc(100% - 7px)" : "100%"
            } 100%, 0 100%)`,
            marginLeft: index ? "-4px" : 0,
          }}
        />
      ))}
    </div>
  );
}
