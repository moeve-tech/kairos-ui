import type { ElementType, ReactNode } from "react";

/** Props NavItem passes to the element it renders as the link. */
export interface NavLinkProps {
  href: string;
  className?: string;
  onClick?: () => void;
  children?: ReactNode;
}

/**
 * Any element type that can render a nav link: `"a"` or a router link
 * component such as `next/link`'s `Link`. Stays framework-agnostic - the
 * library never imports a router.
 */
export type NavLinkComponent = ElementType<NavLinkProps>;

export interface NavItemProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  href?: string;
  /** Optional: e.g. close a mobile nav drawer after navigating. */
  onClick?: () => void;
  /** Optional (default `"a"`): pass e.g. next/link's `Link` for client-side navigation. */
  linkComponent?: NavLinkComponent;
  /**
   * Optional count pill aligned to the right of the row. Nothing is rendered
   * for undefined, null, 0 or "". Numbers above 99 show as "99+". The text is
   * plain content of the link, so it is read together with the label.
   */
  badge?: number | string | null;
}

const BADGE_MAX = 99;

function formatBadge(badge: NavItemProps["badge"]): string | null {
  if (badge === undefined || badge === null || badge === 0 || badge === "") return null;
  if (typeof badge === "number") return badge > BADGE_MAX ? `${BADGE_MAX}+` : String(badge);
  return badge;
}

/**
 * A sidebar navigation link. `active` is the only variant -
 * the rest of the appearance (icon, text) is composed from outside.
 */
export function NavItem({
  icon,
  label,
  active = false,
  href = "#",
  onClick,
  linkComponent: LinkComponent = "a",
  badge,
}: NavItemProps) {
  const badgeText = formatBadge(badge);
  return (
    <LinkComponent
      href={href}
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-base font-bold transition-colors ${
        active ? "bg-brand-accent text-white" : "text-white/70 hover:bg-white/5"
      }`}
    >
      {icon}
      {label}
      {badgeText !== null && (
        <span
          data-testid="nav-item-badge"
          className={`ml-auto min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-bold ${
            active ? "bg-white/25 text-white" : "bg-brand-accent text-white"
          }`}
        >
          {badgeText}
        </span>
      )}
    </LinkComponent>
  );
}
