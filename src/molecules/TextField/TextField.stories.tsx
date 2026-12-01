import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { TextField } from "./TextField";
import { Select } from "../Select/Select";

const meta: Meta<typeof TextField> = {
  title: "Molecules/TextField",
  component: TextField,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof TextField>;

export const Default: Story = {
  args: { label: "Correo", type: "email", placeholder: "nombre@empresa.com", hint: "Usaremos este correo para avisarte." },
};

export const WithError: Story = {
  args: { label: "Correo", type: "email", defaultValue: "nombre@", error: "Escribe un correo válido." },
};

export const Disabled: Story = {
  args: { label: "Correo", defaultValue: "nombre@empresa.com", disabled: true },
};

export const DateField: Story = {
  args: { label: "Desde", type: "date" },
};

const SearchGlyph = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const Search: Story = {
  args: { label: "Buscar", type: "search", placeholder: "Placa o nombre", leading: <SearchGlyph /> },
};

export const PasswordWithToggle: Story = {
  render: () => {
    const [visible, setVisible] = useState(false);
    return (
      <TextField
        label="Contraseña"
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        trailing={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-pressed={visible}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
          >
            {visible ? "Ocultar" : "Mostrar"}
          </button>
        }
      />
    );
  },
};

/** The search hint appears while typing and must not move the other controls. */
export const FilterBar: Story = {
  decorators: [
    (Story) => (
      <div className="max-w-3xl">
        <Story />
      </div>
    ),
  ],
  render: () => {
    const [plate, setPlate] = useState("");
    return (
      <div className="flex items-start gap-3">
        <TextField label="Desde" type="date" />
        <Select
          label="Estado"
          options={[
            { value: "", label: "Todos" },
            { value: "paid", label: "Pagado" },
          ]}
        />
        <TextField
          label="Placa"
          type="search"
          value={plate}
          onValueChange={setPlate}
          leading={<SearchGlyph />}
          hint={plate ? "Presiona Enter para buscar." : undefined}
        />
      </div>
    );
  },
};
