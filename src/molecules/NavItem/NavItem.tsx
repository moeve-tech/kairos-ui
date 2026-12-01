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
}: NavItemProps) {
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
    </LinkComponent>
  );
}
