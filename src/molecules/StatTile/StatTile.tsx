import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "../../atoms/Badge/Badge";
import { ProgressBar } from "../../atoms/ProgressBar/ProgressBar";
import { TrendUpIcon, TrendDownIcon } from "../../icons";

export interface StatTileProps {
  icon: ReactNode;
  label: string;
  value: string;
  /** unit suffix rendered next to `value` in a lighter/smaller style, e.g. "L" */
  unit?: string;
  /** delta badge text, e.g. "+2.4% vs prom. diario" */
  delta?: string;
  deltaTone?: BadgeTone;
  /** optional 0-100 value for the mini bar below (not every tile has one) */
  progressValue?: number;
  progressClassName?: string;
}

// Same idea as TREND_ICON in CompetitorRow: the icon is picked from the
// tone via a Record, so adding/adjusting a tone doesn't touch the JSX
// (Open/Closed) - "neutral" has no obvious up/down direction, so it
// renders no icon, same as CompetitorRow's `stable: null`.
const DELTA_ICON: Record<BadgeTone, ReactNode | null> = {
  success: <TrendUpIcon className="size-4 shrink-0" />,
  danger: <TrendDownIcon className="size-4 shrink-0" />,
  neutral: null,
};

/**
 * One of the result cards ("Volumen Proyectado", "Margen Bruto Proy.",
 * "Ganancia Proyectada"). Purely presentational - it doesn't know where
 * the numbers come from, it just renders them (Dependency Inversion:
 * StatTile depends on props, not on the API or the model).
 *
 * The value is never clipped, however narrow the card gets. The card is an
 * inline-size container, so the value/unit font sizes (`cqi` = 1% of the
 * card's content width) follow the card itself, not the viewport. Both
 * clamp() ramps are tuned so the card renders at today's sizes
 * (text-4xl value / text-2xl unit) once its content box is >= 240px (a 288px
 * card) and shrink linearly down to a readable floor (18px / 14px) at ~142px
 * (a 190px card). Past that floor the unit drops under the value
 * (flex-wrap) and, as a last resort, the value itself breaks
 * (overflow-wrap) instead of being cut off. The delta badge wraps onto
 * several lines inside a rounded rectangle instead of being truncated.
 */
export function StatTile({
  icon,
  label,
  value,
  unit,
  delta,
  deltaTone = "success",
  progressValue,
  progressClassName = "bg-info",
}: StatTileProps) {
  return (
    <div className="relative flex flex-1 flex-col gap-4 overflow-hidden rounded-2xl bg-surface-card p-6 shadow-card [container-type:inline-size]">
      <span className="pointer-events-none absolute right-5 top-5 text-border">{icon}</span>
      <h3 className="max-w-[min(80%,calc(100%-2.5rem))] text-lg font-semibold text-text-secondary">{label}</h3>
      <p className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="text-[length:clamp(1.125rem,18.4cqi-0.5rem,2.25rem)] font-bold leading-[1.1111] text-text-primary [overflow-wrap:anywhere]">
          {value}
        </span>
        {unit && (
          <span className="text-[length:clamp(0.875rem,12.3cqi-0.333rem,1.5rem)] font-medium leading-[1.3333] text-text-tertiary">
            {unit}
          </span>
        )}
      </p>
      {delta && (
        <Badge tone={deltaTone} className="w-fit max-w-full gap-1 text-left !rounded-2xl">
          {DELTA_ICON[deltaTone]}
          {delta}
        </Badge>
      )}
      {progressValue !== undefined && (
        <ProgressBar value={progressValue} fillClassName={progressClassName} />
      )}
    </div>
  );
}
