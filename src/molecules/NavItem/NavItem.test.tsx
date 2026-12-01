import { forwardRef } from "react";
import type { MouseEventHandler, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NavItem } from "./NavItem";
import type { NavLinkComponent, NavLinkProps } from "./NavItem";

// Local mock with the shape of next/link's Link (no `next` dependency):
// href may be a string or an object, onClick receives the mouse event, forwardRef.
interface UrlObjectLike {
  pathname?: string;
}
interface RouterLinkProps {
  href: string | UrlObjectLike;
  className?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  children?: ReactNode;
}
const RouterLink = forwardRef<HTMLAnchorElement, RouterLinkProps>(function RouterLink(
  { href, ...rest },
  ref,
) {
  return <a ref={ref} data-router-link="true" href={typeof href === "string" ? href : (href.pathname ?? "")} {...rest} />;
});

describe("NavItem", () => {
  it("renders the label as a link, with the given href", () => {
    render(<NavItem icon={<span>ico</span>} label="Pricing" href="/simulador" />);
    const link = screen.getByRole("link", { name: /Pricing/ });
    expect(link).toHaveAttribute("href", "/simulador");
  });

  it("uses href='#' by default", () => {
    render(<NavItem icon={<span>ico</span>} label="Pricing" />);
    expect(screen.getByRole("link")).toHaveAttribute("href", "#");
  });

  it("when active=true uses the accent background instead of the dim text", () => {
    render(<NavItem icon={<span>ico</span>} label="Pricing" active />);
    const link = screen.getByRole("link");
    expect(link).toHaveClass("bg-brand-accent");
    expect(link).not.toHaveClass("text-white/70");
  });

  it("when active=false (default) uses the dim text", () => {
    render(<NavItem icon={<span>ico</span>} label="Pricing" />);
    expect(screen.getByRole("link")).toHaveClass("text-white/70");
  });

  it("calls onClick when provided (e.g. to close a mobile nav drawer on navigate)", () => {
    const onClick = vi.fn();
    render(<NavItem icon={<span>ico</span>} label="Pricing" onClick={onClick} />);
    fireEvent.click(screen.getByRole("link"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders fine with no onClick at all (it's optional)", () => {
    render(<NavItem icon={<span>ico</span>} label="Pricing" />);
    expect(() => fireEvent.click(screen.getByRole("link"))).not.toThrow();
  });

  it("renders a plain <a> with the same attributes by default (no linkComponent)", () => {
    render(<NavItem icon={<span>ico</span>} label="Pricing" href="/pricing" active />);
    const link = screen.getByRole("link");
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/pricing");
    expect(link).not.toHaveAttribute("data-router-link");
  });

  it("renders the given linkComponent, passing href, className, onClick and children", () => {
    const onClick = vi.fn();
    render(<NavItem icon={<span>ico</span>} label="Pricing" href="/pricing" active onClick={onClick} linkComponent={RouterLink} />);
    const link = screen.getByRole("link", { name: /Pricing/ });
    expect(link).toHaveAttribute("data-router-link", "true");
    expect(link).toHaveAttribute("href", "/pricing");
    expect(link).toHaveClass("bg-brand-accent");
    expect(screen.getByText("ico")).toBeInTheDocument();
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("accepts a next/link-shaped component as NavLinkComponent without casts (type-level)", () => {
    // Checked by `npm run typecheck`: these assignments must compile.
    const asComponent: NavLinkComponent = RouterLink;
    const asIntrinsic: NavLinkComponent = "a";
    const props: NavLinkProps = { href: "/x" };
    expect([asComponent, asIntrinsic, props]).toHaveLength(3);
  });
});
