import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatTile } from "./StatTile";

describe("StatTile", () => {
  it("always renders label and value", () => {
    render(<StatTile icon={<span>ico</span>} label="MARGEN BRUTO PROY." value="15.0%" />);
    expect(screen.getByText("MARGEN BRUTO PROY.")).toBeInTheDocument();
    expect(screen.getByText("15.0%")).toBeInTheDocument();
  });

  it("only shows the delta badge when 'delta' is passed", () => {
    const { rerender } = render(<StatTile icon={<span>ico</span>} label="VOLUMEN" value="14.2k" />);
    expect(screen.queryByText("-800L")).not.toBeInTheDocument();

    rerender(<StatTile icon={<span>ico</span>} label="VOLUMEN" value="14.2k" delta="-800L" />);
    expect(screen.getByText("-800L")).toBeInTheDocument();
  });

  it("only draws the progress bar when 'progressValue' is passed (0 counts as defined)", () => {
    const { container, rerender } = render(<StatTile icon={<span>ico</span>} label="X" value="1" />);
    expect(container.querySelector(".rounded-full.bg-border")).not.toBeInTheDocument();

    rerender(<StatTile icon={<span>ico</span>} label="X" value="1" progressValue={0} />);
    expect(container.querySelector(".rounded-full.bg-border")).toBeInTheDocument();
  });

  // jsdom computes no layout: these assert structure/classes that guard against clipping, not pixels.
  describe("narrow card safeguards", () => {
    it("makes the card an inline-size container so value sizes follow the card width", () => {
      const { container } = render(<StatTile icon={<span>ico</span>} label="X" value="1" />);
      expect(container.firstElementChild?.className).toContain("[container-type:inline-size]");
    });

    it("sizes value and unit with clamp() in cqi and lets them wrap instead of clipping", () => {
      render(<StatTile icon={<span>ico</span>} label="X" value="$1,250,135.42" unit="MXN" />);
      const value = screen.getByText("$1,250,135.42");
      const unit = screen.getByText("MXN");
      expect(value.className).toContain("cqi");
      expect(value.className).toContain("[overflow-wrap:anywhere]");
      expect(unit.className).toContain("cqi");
      expect(value.parentElement?.className).toContain("flex-wrap");
    });

    it("lets the delta badge shrink to the card and wrap its text", () => {
      render(<StatTile icon={<span>ico</span>} label="X" value="1" delta="Promedio del periodo" />);
      const badge = screen.getByText("Promedio del periodo");
      expect(badge.className).toContain("max-w-full");
      expect(badge.className).not.toContain("whitespace-nowrap");
    });
  });
});
