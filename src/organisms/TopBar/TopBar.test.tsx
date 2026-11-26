import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TopBar } from "./TopBar";

describe("TopBar", () => {
  it("renders the last-updated label but no visible stationName text", () => {
    render(<TopBar stationName="CDMX - Estación Central" lastUpdatedLabel="Última actualización: hoy, 14:32" />);
    expect(screen.getByText("Última actualización: hoy, 14:32")).toBeInTheDocument();
    expect(screen.queryByText("CDMX - Estación Central")).not.toBeInTheDocument();
  });

  it("exposes stationName as the header's accessible name (aria-label)", () => {
    render(<TopBar stationName="CDMX - Estación Central" lastUpdatedLabel="Y" />);
    expect(screen.getByRole("banner", { name: "CDMX - Estación Central" })).toBeInTheDocument();
  });

  it("does not render an Avatar/identity element", () => {
    const { container } = render(<TopBar stationName="X" lastUpdatedLabel="Y" />);
    // Avatar renders a rounded-full circle distinct from the status dot (size-8/size-10 vs size-2).
    expect(container.querySelector(".size-8, .size-10")).not.toBeInTheDocument();
  });

  it("with onRefresh omitted, the 'Actualizar datos' button is not rendered", () => {
    render(<TopBar stationName="X" lastUpdatedLabel="Y" />);
    expect(screen.queryByText("Actualizar datos")).not.toBeInTheDocument();
  });

  it("with onRefresh provided, the 'Actualizar datos' button is rendered and calls it on click", () => {
    const onRefresh = vi.fn();
    render(<TopBar stationName="X" lastUpdatedLabel="Y" onRefresh={onRefresh} />);
    fireEvent.click(screen.getByText("Actualizar datos"));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("with onRefresh provided and refreshing=true, the button is rendered but disabled", () => {
    const onRefresh = vi.fn();
    render(<TopBar stationName="X" lastUpdatedLabel="Y" onRefresh={onRefresh} refreshing />);
    expect(screen.getByText("Actualizar datos").closest("button")).toBeDisabled();
  });

  it("with statusTone omitted, the status dot is success (green)", () => {
    const { container } = render(<TopBar stationName="X" lastUpdatedLabel="Y" />);
    const dot = container.querySelector("span.rounded-full.size-2");
    expect(dot).toHaveClass("bg-success-dark");
  });

  it("with statusTone='neutral', the status dot uses the neutral token", () => {
    const { container } = render(<TopBar stationName="X" lastUpdatedLabel="Y" statusTone="neutral" />);
    const dot = container.querySelector("span.rounded-full.size-2");
    expect(dot).toHaveClass("bg-text-tertiary");
    expect(dot).not.toHaveClass("bg-success-dark");
  });

  it("with lastUpdatedLabel omitted, renders no status dot/label", () => {
    const { container } = render(<TopBar stationName="X" />);
    expect(container.querySelector("span.rounded-full.size-2")).not.toBeInTheDocument();
  });

  it("renders middleContent alongside the status block and refresh button", () => {
    const onRefresh = vi.fn();
    render(
      <TopBar
        stationName="X"
        lastUpdatedLabel="Y"
        onRefresh={onRefresh}
        middleContent={<span data-testid="middle">tabs</span>}
      />,
    );
    expect(screen.getByTestId("middle")).toBeInTheDocument();
    expect(screen.getByText("Actualizar datos")).toBeInTheDocument();
  });

  it("the header is 56px tall (h-14)", () => {
    const { container } = render(<TopBar stationName="X" />);
    expect(container.querySelector("header")).toHaveClass("h-14");
  });

  it("reserves left space on mobile for the Sidebar's hamburger button, back to the normal padding on md+", () => {
    const { container } = render(<TopBar stationName="X" />);
    const header = container.querySelector("header");
    expect(header).toHaveClass("pl-[72px]");
    expect(header).toHaveClass("md:px-6");
  });

  it("the refresh button keeps 'Actualizar datos' as its accessible name and is a 40px icon-only target below md", () => {
    render(<TopBar stationName="X" onRefresh={vi.fn()} />);
    const button = screen.getByRole("button", { name: "Actualizar datos" });
    expect(button).toHaveClass("max-md:size-10");
    expect(screen.getByText("Actualizar datos")).toHaveClass("sr-only", "md:not-sr-only");
  });

  it("the status label is visually hidden below md but still in the DOM for screen readers", () => {
    render(<TopBar stationName="X" lastUpdatedLabel="Actualizado hace 2 min" />);
    expect(screen.getByText("Actualizado hace 2 min")).toHaveClass("sr-only", "md:not-sr-only");
  });

  it("wraps middleContent in a non-wrapping, shrinkable container that is transparent on md+", () => {
    render(<TopBar stationName="X" middleContent={<a href="#">Volver a Fluxer</a>} />);
    const wrapper = screen.getByText("Volver a Fluxer").parentElement;
    expect(wrapper).toHaveClass("min-w-0", "whitespace-nowrap", "md:contents");
  });

  it("renders no middleContent wrapper when middleContent is omitted", () => {
    const { container } = render(<TopBar stationName="X" />);
    expect(container.querySelector(".md\\:contents")).not.toBeInTheDocument();
  });

  it("uses the Sidebar's solid dark colour below md and the translucent blurred surface on md+", () => {
    const { container } = render(<TopBar stationName="X" />);
    const header = container.querySelector("header");
    expect(header).toHaveClass("bg-brand-sidebar", "md:bg-surface-page/80", "md:backdrop-blur-md");
    expect(header).not.toHaveClass("bg-surface-page/80", "backdrop-blur-md");
  });

  it("forces middleContent descendants white below md only", () => {
    render(<TopBar stationName="X" middleContent={<a className="text-brand-primary" href="#">Volver a Fluxer</a>} />);
    const wrapper = screen.getByText("Volver a Fluxer").parentElement;
    expect(wrapper).toHaveClass("max-md:text-white", "max-md:[&_*]:!text-white");
  });

  it("the refresh button uses a light translucent treatment below md", () => {
    render(<TopBar stationName="X" onRefresh={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Actualizar datos" })).toHaveClass(
      "max-md:!bg-white/15",
      "max-md:hover:!bg-white/25",
      "max-md:!shadow-none",
    );
  });
});
