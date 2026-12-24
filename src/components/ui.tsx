import type { ComponentProps, ReactNode } from "react";

export const buttonBase =
  "inline-flex min-h-12 items-center justify-center rounded-xl border-2 border-accent px-[22px] py-3 text-center leading-tight font-bold disabled:opacity-50";

export const fieldClass =
  "min-h-12 w-full rounded-xl border-2 border-ink bg-panel px-[13px] py-2.5 text-[17px] leading-[1.4] font-normal text-ink placeholder:text-ink placeholder:opacity-65";

export function Button({
  primary = false,
  className = "",
  ...props
}: ComponentProps<"button"> & { primary?: boolean }) {
  const look = primary ? "bg-accent text-on-accent" : "text-accent";
  return <button type="button" className={`${buttonBase} ${look} ${className}`} {...props} />;
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-[18px]">
      <h2 className="text-[clamp(25px,2.4vw,31px)]">{title}</h2>
      {children}
    </section>
  );
}

export function Field({
  label,
  hint,
  className = "",
  children,
}: {
  label: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`grid content-start gap-[5px] font-semibold ${className}`}>
      {label}
      {children}
      {hint && <small className="text-sm leading-[1.4] font-normal">{hint}</small>}
    </label>
  );
}

export interface Choice<T extends string> {
  value: T;
  label: string;
  /** CSS background for a colour dot. */
  swatch?: string;
}

/** A row of radio buttons drawn as chips. */
export function Chips<T extends string>({
  legend,
  name,
  choices,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-[7px] font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => (
          <label key={choice.value} className="relative cursor-pointer">
            <input
              type="radio"
              className="peer sr-only"
              name={name}
              value={choice.value}
              checked={choice.value === value}
              onChange={() => onChange(choice.value)}
            />
            <span className="flex min-h-[46px] items-center gap-[9px] rounded-xl border-2 border-transparent bg-panel px-4 py-1.5 font-semibold peer-checked:border-accent peer-checked:text-accent">
              {choice.swatch && (
                <i className="size-6 rounded-full" style={{ background: choice.swatch }} />
              )}
              {choice.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
