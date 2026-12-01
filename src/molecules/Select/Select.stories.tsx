import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { Select } from "./Select";
import { DateRangePicker, type DateRangeValue } from "../DateRangePicker/DateRangePicker";

const meta: Meta<typeof Select> = {
  title: "Molecules/Select",
  component: Select,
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
type Story = StoryObj<typeof Select>;

const OPTIONS = [
  { value: "", label: "Todos los clientes" },
  { value: "acme", label: "Acme S.A. de C.V." },
  { value: "globex", label: "Globex" },
];

export const Default: Story = {
  args: { label: "Cliente", options: OPTIONS, hint: "Filtra la tabla por cliente." },
};

export const WithError: Story = {
  args: { label: "Cliente", options: OPTIONS, error: "Selecciona un cliente.", defaultValue: "" },
};

export const Disabled: Story = {
  args: { label: "Cliente", options: OPTIONS, disabled: true },
};

export const WithoutLabel: Story = {
  args: { "aria-label": "Tipo", options: OPTIONS },
};

/** Same look as the DateRangePicker trigger next to it (rounded-xl, border, brand focus ring). */
export const FilterBar: Story = {
  decorators: [
    (Story) => (
      <div className="min-h-[28rem] max-w-none">
        <Story />
      </div>
    ),
  ],
  render: function FilterBar() {
    const [client, setClient] = useState("");
    const [type, setType] = useState("");
    const [range, setRange] = useState<DateRangeValue>({ startDate: "", endDate: "" });
    return (
      <div className="flex flex-wrap items-end gap-4">
        <Select label="Cliente" className="w-56" options={OPTIONS} value={client} onValueChange={setClient} />
        <Select
          label="Tipo"
          className="w-44"
          value={type}
          onValueChange={setType}
          options={[
            { value: "", label: "Todos" },
            { value: "charge", label: "Cargo" },
            { value: "refund", label: "Reembolso" },
          ]}
        />
        <DateRangePicker {...range} onChange={setRange} className="w-96" />
      </div>
    );
  },
};
