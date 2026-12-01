import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Select } from "./Select";

const OPTIONS = [
  { value: "", label: "Todos los clientes" },
  { value: "a", label: "Cliente A" },
  { value: "b", label: "Cliente B", disabled: true },
];

describe("Select", () => {
  it("links the visible label to the native select", () => {
    render(<Select label="Cliente" options={OPTIONS} />);
    expect(screen.getByLabelText("Cliente").tagName).toBe("SELECT");
    expect(screen.getByRole("combobox", { name: "Cliente" })).toBeInTheDocument();
  });

  it("works without a label when aria-label is passed", () => {
    render(<Select aria-label="Tipo" options={OPTIONS} />);
    expect(screen.getByRole("combobox", { name: "Tipo" })).toBeInTheDocument();
  });

  it("renders options from the `options` prop, including disabled ones", () => {
    render(<Select label="Cliente" options={OPTIONS} />);
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(screen.getByRole("option", { name: "Cliente B" })).toBeDisabled();
  });

  it("renders options from `children` and tolerates `options={null}`", () => {
    render(
      <Select label="Cliente" options={null}>
        <option value="x">Equis</option>
        <option value="y">Ye</option>
      </Select>,
    );
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Equis", "Ye"]);
  });

  it("calls onValueChange with the value, and still calls onChange", () => {
    const onValueChange = vi.fn();
    const onChange = vi.fn();
    render(<Select label="Cliente" options={OPTIONS} onValueChange={onValueChange} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Cliente"), { target: { value: "a" } });
    expect(onValueChange).toHaveBeenCalledWith("a");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("forwards native attributes (name, required, value) to the select", () => {
    render(<Select label="Cliente" options={OPTIONS} name="client" required value="a" onChange={() => {}} />);
    const select = screen.getByLabelText("Cliente") as HTMLSelectElement;
    expect(select).toHaveAttribute("name", "client");
    expect(select).toBeRequired();
    expect(select.value).toBe("a");
  });

  it("indicates focus with a 1px brand border, no ring; an error keeps its danger border", () => {
    const { unmount } = render(<Select label="Cliente" options={OPTIONS} />);
    let select = screen.getByLabelText("Cliente");
    expect(select).toHaveClass("border-border", "focus:border-brand-primary");
    expect(select.className).not.toMatch(/ring/);
    unmount();
    render(<Select label="Cliente" options={OPTIONS} error="Mal" />);
    select = screen.getByLabelText("Cliente");
    expect(select).toHaveClass("border-danger");
    expect(select).not.toHaveClass("focus:border-brand-primary");
  });

  it("sets aria-invalid and links the error message through aria-describedby", () => {
    render(<Select label="Cliente" options={OPTIONS} error="Selecciona un cliente" hint="Ignorado" />);
    const select = screen.getByLabelText("Cliente");
    expect(select).toHaveAttribute("aria-invalid", "true");
    const message = screen.getByText("Selecciona un cliente");
    expect(select.getAttribute("aria-describedby")).toBe(message.id);
    expect(screen.queryByText("Ignorado")).not.toBeInTheDocument();
  });

  it("links the hint when there is no error, and merges a consumer aria-describedby", () => {
    render(<Select label="Cliente" options={OPTIONS} hint="Opcional" aria-describedby="extra" />);
    const select = screen.getByLabelText("Cliente");
    expect(select).not.toHaveAttribute("aria-invalid");
    expect(select.getAttribute("aria-describedby")).toBe(`extra ${screen.getByText("Opcional").id}`);
  });

  it("can be disabled", () => {
    render(<Select label="Cliente" options={OPTIONS} disabled />);
    expect(screen.getByLabelText("Cliente")).toBeDisabled();
  });

  it("applies className to the wrapper, not to the select", () => {
    const { container } = render(<Select label="Cliente" options={OPTIONS} className="max-w-xs" />);
    expect(container.firstElementChild).toHaveClass("max-w-xs");
    expect(screen.getByLabelText("Cliente")).not.toHaveClass("max-w-xs");
  });

  it("announces the error message with role=alert", () => {
    render(<Select label="Cliente" options={OPTIONS} error="Selecciona un cliente" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Selecciona un cliente");
  });

  it("does not use role=alert for a hint-only message", () => {
    render(<Select label="Cliente" options={OPTIONS} hint="Opcional" />);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText("Opcional")).toBeInTheDocument();
  });

  it("accepts a readonly (`as const`) options array", () => {
    const READONLY_OPTIONS = [
      { value: "a", label: "Cliente A" },
      { value: "b", label: "Cliente B" },
    ] as const;
    render(<Select label="Cliente" options={READONLY_OPTIONS} />);
    expect(screen.getAllByRole("option")).toHaveLength(2);
  });
});
