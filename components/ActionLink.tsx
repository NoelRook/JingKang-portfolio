import type { ComponentProps } from "react";

/**
 * How main actions look across the site. Links inside sentences keep the
 * underline; these are for the things a visitor came to do.
 */
export const ACTION = {
  /** Pill shape, at least 44 pixels high so it is easy to tap. */
  base: "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-sm font-bold no-underline transition-colors motion-reduce:transition-none",
  /** The one thing to do on this view. */
  primary: "bg-wood text-paper hover:bg-ink hover:text-paper",
  /** Anything else beside it. */
  secondary: "border border-wood text-wood hover:bg-wood hover:text-paper",
  /** On a dark or busy background, such as a screen in the room. */
  light: "border border-line bg-paper text-ink hover:bg-cream hover:text-ink",
} as const;

export type ActionVariant = Exclude<keyof typeof ACTION, "base">;

export function actionClass(variant: ActionVariant = "primary", extra = "") {
  return `${ACTION.base} ${ACTION[variant]} ${extra}`.trim();
}

/** A link that looks like a button. Pass `newTab` for links that leave the site or open a file. */
export function ActionLink({
  variant = "primary",
  newTab = false,
  className = "",
  ...props
}: ComponentProps<"a"> & { variant?: ActionVariant; newTab?: boolean }) {
  return (
    <a {...(newTab && { target: "_blank", rel: "noopener" })} {...props} className={actionClass(variant, className)} />
  );
}
