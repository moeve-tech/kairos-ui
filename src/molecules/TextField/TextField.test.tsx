import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TextField } from "./TextField";

describe("TextField", () => {
  it("links the visible label to the input", () => {
    render(<TextField label="Correo" />);
    expect(screen.getByLabelText("Correo").tagName).toBe("INPUT");
  });

  it("forwards type and native attributes to the input", () => {
    render(<TextField label="Desde" type="date" min="2026-01-01" required placeholder="x" />);
    const input = screen.getByLabelText("Desde");
    expect(input).toHaveAttribute("type", "date");
    expect(input).toHaveAttribute("min", "2026-01-01");
    expect(input).toBeRequired();
  });

  it("calls onValueChange with the value, and still calls onChange", () => {
    const onValueChange = vi.fn();
    const onChange = vi.fn();
    render(<TextField label="Placa" onValueChange={onValueChange} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Placa"), { target: { value: "ABC" } });
    expect(onValueChange).toHaveBeenCalledWith("ABC");
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("indicates focus with a 1px brand border, no ring; an error keeps its danger border", () => {
    const { unmount } = render(<TextField label="Correo" />);
    let input = screen.getByLabelText("Correo");
    expect(input).toHaveClass("border-border", "focus:border-brand-primary");
    expect(input.className).not.toMatch(/ring/);
    unmount();
    render(<TextField label="Correo" error="Mal" />);
    input = screen.getByLabelText("Correo");
    expect(input).toHaveClass("border-danger");
    expect(input).not.toHaveClass("focus:border-brand-primary");
  });

  it("announces the error and links it to the input", () => {
    render(<TextField label="Correo" error="Correo inválido" aria-describedby="extra" />);
    const input = screen.getByLabelText("Correo");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Correo inválido");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input.getAttribute("aria-describedby")).toBe(`extra ${alert.id}`);
  });

  it("shows a hint without role=alert", () => {
    render(<TextField label="Placa" hint="Mínimo 3 letras" />);
    expect(screen.getByText("Mínimo 3 letras")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByLabelText("Placa")).not.toHaveAttribute("aria-invalid");
  });

  it("replaces the hint with the error when both are passed", () => {
    render(<TextField label="Placa" hint="Ayuda" error="Falla" />);
    expect(screen.queryByText("Ayuda")).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("Falla");
  });

  it("can be disabled", () => {
    render(<TextField label="Placa" disabled />);
    expect(screen.getByLabelText("Placa")).toBeDisabled();
  });

  it("renders leading and trailing slots, trailing stays interactive", () => {
    const onClick = vi.fn();
    render(
      <TextField
        label="Clave"
        leading={<span data-testid="lead" />}
        trailing={<button type="button" onClick={onClick}>Mostrar</button>}
      />,
    );
    expect(screen.getByTestId("lead")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mostrar" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("applies className to the wrapper, not the input", () => {
    const { container } = render(<TextField label="A" className="max-w-xs" />);
    expect(container.firstElementChild).toHaveClass("max-w-xs");
    expect(screen.getByLabelText("A")).not.toHaveClass("max-w-xs");
  });
});
