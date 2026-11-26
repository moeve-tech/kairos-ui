import type { ReactNode } from "react";
import { Button } from "../../atoms/Button/Button";
import { RefreshIcon } from "../../icons";

export type TopBarStatusTone = "success" | "neutral";

const STATUS_DOT_CLASSES: Record<TopBarStatusTone, string> = {
  success: "bg-success-dark",
  // same token RealtimeStatusBadge (redisplay-superadmin) uses for its
  // "Conectando..." dot, so both components agree on what "neutral" looks like.
  neutral: "bg-text-tertiary",
};

export interface TopBarProps {
  /**
   * Not rendered as visible text anymore - the screen's own `<h1>` is the
   * single source of the visible title. Used only as the `aria-label` of
   * this `<header>`, so the bar keeps an accessible name for screen readers.
   */
  stationName: string;
  /** Omitted: no status dot/label is rendered at all (most screens have no real "live" data to report - a fixed decorative "En vivo" is misleading). Pass a string only when it reflects something real (e.g. an actual WebSocket connection state). */
  lastUpdatedLabel?: string;
  /** Omitted: the "Actualizar datos" button is not rendered at all (no screen today refreshes anything through it - a button that does nothing on click is worse than no button). Pass a handler only when it actually refreshes real data. */
  onRefresh?: () => void;
  refreshing?: boolean;
  /** optional content rendered between the station info and the refresh button - e.g. product tabs. */
  middleContent?: ReactNode;
  /** Tone of the "last updated" status dot. Omitted (default) is "success" - today's fixed green dot. */
  statusTone?: TopBarStatusTone;
}

/**
 * The fixed top bar (56px; dark sidebar colour below md, translucent blur on md+), to the right of the sidebar. It no
 * longer renders a visible title or an identity avatar - the screen's own
 * `<h1>` is the single source of the title, and the Sidebar is the single
 * source of session identity. The only real content this bar renders is the
 * "last updated" status (when passed) and the optional refresh button.
 */
export function TopBar({
  stationName,
  lastUpdatedLabel,
  onRefresh,
  refreshing = false,
  middleContent,
  statusTone = "success",
}: TopBarProps) {
  return (
    <header
      aria-label={stationName}
      className="fixed left-0 right-0 top-0 z-10 flex h-14 items-center justify-between gap-2 bg-brand-sidebar pl-[72px] pr-3 shadow-header md:left-[260px] md:bg-surface-page/80 md:backdrop-blur-md md:gap-4 md:px-6"
    >
      <div className="shrink-0">
        {lastUpdatedLabel !== undefined && (
          <div className="flex items-center gap-2">
            <span className={`size-2 rounded-full ${STATUS_DOT_CLASSES[statusTone]}`} />
            <span className="sr-only text-xs font-medium text-text-secondary md:not-sr-only">{lastUpdatedLabel}</span>
          </div>
        )}
      </div>

      {middleContent && (
        // Below md: takes the free space and clips instead of wrapping/overflowing.
        // md+: `contents` makes this wrapper vanish so the layout is the original one.
        // Below md the bar is the dark sidebar colour: force every descendant white (`!`
        // beats consumer colour classes such as `text-brand-primary`); md+ keeps theirs.
        <div className="flex min-w-0 flex-1 justify-end overflow-hidden whitespace-nowrap max-md:text-white max-md:[&_*]:!text-white md:contents">
          {middleContent}
        </div>
      )}

      <div className="flex shrink-0 items-center gap-4">
        {onRefresh && (
          <Button
            variant="primary"
            icon={<RefreshIcon className={`size-4 ${refreshing ? "animate-spin" : ""}`} />}
            onClick={onRefresh}
            disabled={refreshing}
            // Below md: icon-only 40px circle; the text stays as the accessible name.
            // Light translucent treatment so it reads on the dark bar (not blue-on-teal).
            className="max-md:size-10 max-md:p-0 max-md:!bg-white/15 max-md:!shadow-none max-md:hover:!bg-white/25"
          >
            <span className="sr-only md:not-sr-only">Actualizar datos</span>
          </Button>
        )}
      </div>
    </header>
  );
}
