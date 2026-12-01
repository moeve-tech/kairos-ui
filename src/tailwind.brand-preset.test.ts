import { describe, expect, it } from "vitest";
import postcss from "postcss";
import tailwind from "tailwindcss";
import resolveConfig from "tailwindcss/resolveConfig";
import uiPreset from "../tailwind.preset";
import brandPreset from "../tailwind.brand-preset";

describe("tailwind.brand-preset", () => {
  it("overrides brand colors and keeps the default preset's other colors", () => {
    const { theme } = resolveConfig({ presets: [uiPreset, brandPreset], content: [] } as never) as never as {
      theme: { colors: Record<string, Record<string, string>> };
    };
    expect(theme.colors.brand.primary).toContain("var(--brand-primary-rgb)");
    expect(theme.colors.surface.page).toBe("#ffffff");
    expect(theme.colors.danger.DEFAULT).toBe("#ba1a1a");
  });

  it("compiles bg-brand-primary to the variable and declares the red default on :root", async () => {
    const result = await postcss([
      tailwind({
        presets: [uiPreset, brandPreset],
        content: [{ raw: '<div class="bg-brand-primary text-brand-text"></div>' }],
        corePlugins: { preflight: false },
      } as never),
    ]).process("@tailwind base; @tailwind utilities;", { from: undefined });
    expect(result.css).toContain("--brand-primary-rgb: 213 43 30");
    expect(result.css).toMatch(/\.bg-brand-primary\s*{[^}]*rgb\(var\(--brand-primary-rgb\) \/ var\(--tw-bg-opacity/);
  });

  it("default preset alone compiles text-brand-text to the same hex as brand.primary", async () => {
    const result = await postcss([
      tailwind({
        presets: [uiPreset],
        content: [{ raw: '<div class="text-brand-text"></div>' }],
        corePlugins: { preflight: false },
      } as never),
    ]).process("@tailwind utilities;", { from: undefined });
    expect(result.css).toMatch(/\.text-brand-text\s*{[^}]*rgb\(0 99 149 \/ var\(--tw-text-opacity/);
  });

  it("with the red preset, text-brand-text compiles to the darkened color-mix", async () => {
    const result = await postcss([
      tailwind({
        presets: [uiPreset, brandPreset],
        content: [{ raw: '<div class="text-brand-text"></div>' }],
        corePlugins: { preflight: false },
      } as never),
    ]).process("@tailwind utilities;", { from: undefined });
    expect(result.css).toMatch(/\.text-brand-text\s*{[^}]*color-mix\(in srgb, rgb\(var\(--brand-primary-rgb\)\) 78%, black\)/);
  });
});
