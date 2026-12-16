import { ICON_SPRITE, TECH_ICONS } from "@/lib/skill-icons";

/**
 * Small decorative icon for a skill or stack name, drawn from the sprite in
 * currentColor. `id` overrides the lookup (French skill names, mapped by
 * position). Renders nothing when the name has no icon.
 */
export function TechIcon({ name, id, className }: { name?: string; id?: string | null; className?: string }) {
  const symbol = id ?? (name ? TECH_ICONS[name] : undefined);
  if (!symbol) return null;
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href={`${ICON_SPRITE}#${symbol}`} />
    </svg>
  );
}
