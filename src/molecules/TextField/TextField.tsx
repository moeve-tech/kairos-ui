import { useId, type ChangeEvent, type InputHTMLAttributes, type ReactNode } from "react";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "className"> {
  /** Visible label linked to the input. Without it, pass `aria-label`. */
  label?: string;
  /** Helper text under the field. Hidden while `error` is shown. */
  hint?: string;
  /** Error message: turns the border red, sets `aria-invalid`, is linked via `aria-describedby` and is announced (`role="alert"`). */
  error?: string;
  /** Decorative content inside the control, on the left (e.g. a search icon). Not interactive. */
  leading?: ReactNode;
  /** Content inside the control, on the right (e.g. a show-password button). Can be interactive. */
  trailing?: ReactNode;
  /** Convenience over `onChange`: receives the input value directly. */
  onValueChange?: (value: string) => void;
  /** Applied to the wrapper (full width by default), not to the native input. */
  className?: string;
}

/**
 * Native `<input>` with the same look as `Select` (`rounded-xl`, same border,
 * same focus ring, same label/message layout). Every native input attribute
 * (`type`, `value`, `min`, `inputMode`, `aria-*`...) is forwarded to the input.
 *
 * Height is explicit (`h-[2.875rem]` = 46px = `Select`'s `p-3` + 20px line +
 * border) with no vertical padding: browsers size `type="date"` and
 * `type="search"` from their internal widgets, so padding-based sizing would
 * make them taller/shorter than a `Select` next to them in a filter bar.
 */
export function TextField({
  label,
  hint,
  error,
  leading,
  trailing,
  onValueChange,
  onChange,
  className = "",
  id,
  disabled,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const message = error || hint;
  const describedBy = [ariaDescribedBy, message ? messageId : undefined].filter(Boolean).join(" ") || undefined;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    onValueChange?.(event.target.value);
  };

  return (
    <div className={`flex w-full flex-col gap-1.5 ${className}`.trim()}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-text-primary">
          {label}
        </label>
      )}
      <div className="relative">
        {leading && (
          <span className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center text-text-tertiary">
            {leading}
          </span>
        )}
        <input
          {...rest}
          id={inputId}
          disabled={disabled}
          onChange={handleChange}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-[2.875rem] w-full rounded-xl border bg-white px-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-tertiary focus-visible:ring-2 focus-visible:ring-brand-primary disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-tertiary ${
            leading ? "pl-10" : ""
          } ${trailing ? "pr-11" : ""} ${error ? "border-danger" : "border-border"}`.replace(/\s+/g, " ")}
        />
        {trailing && <span className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center">{trailing}</span>}
      </div>
      {message && (
        <p id={messageId} role={error ? "alert" : undefined} className={`text-xs ${error ? "text-danger-dark" : "text-text-tertiary"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
