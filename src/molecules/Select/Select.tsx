import { useId, type ChangeEvent, type ReactNode, type SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "../../icons";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size" | "className"> {
  /** Visible label linked to the select. Without it, pass `aria-label`. */
  label?: string;
  /** Helper text under the field. Hidden while `error` is shown. */
  hint?: string;
  /** Error message: turns the border red, sets `aria-invalid`, is linked via `aria-describedby` and is announced (`role="alert"`). */
  error?: string;
  /** Options as data. Rendered before `children` when both are passed. */
  options?: readonly SelectOption[] | null;
  /** Options as `<option>`/`<optgroup>` elements, for consumers that already build them. */
  children?: ReactNode;
  /** Convenience over `onChange`: receives the selected value directly. */
  onValueChange?: (value: string) => void;
  /** Applied to the wrapper (full width by default), not to the native select. */
  className?: string;
}

/**
 * Native `<select>` with the library's field look. It stays native on
 * purpose (keyboard, screen readers and the OS picker on mobile come for
 * free): only the arrow is replaced (`appearance-none` + ChevronDownIcon).
 * Single size, same height as the portal text fields (`p-3 text-sm`).
 * Every native select attribute is forwarded to the `<select>`.
 */
export function Select({
  label,
  hint,
  error,
  options,
  children,
  onValueChange,
  onChange,
  className = "",
  id,
  disabled,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: SelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const messageId = `${selectId}-message`;
  const message = error || hint;
  const describedBy = [ariaDescribedBy, message ? messageId : undefined].filter(Boolean).join(" ") || undefined;

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange?.(event);
    onValueChange?.(event.target.value);
  };

  return (
    <div className={`flex w-full flex-col gap-1.5 ${className}`.trim()}>
      {label && (
        <label htmlFor={selectId} className="text-sm font-semibold text-text-primary">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          {...rest}
          id={selectId}
          disabled={disabled}
          onChange={handleChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`w-full appearance-none rounded-xl border bg-white p-3 pr-10 text-sm text-text-primary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand-primary disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-tertiary ${
            error ? "border-danger" : "border-border"
          }`}
        >
          {options?.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
          {children}
        </select>
        <ChevronDownIcon
          aria-hidden="true"
          className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-text-tertiary"
        />
      </div>
      {message && (
        <p id={messageId} role={error ? "alert" : undefined} className={`text-xs ${error ? "text-danger-dark" : "text-text-tertiary"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
