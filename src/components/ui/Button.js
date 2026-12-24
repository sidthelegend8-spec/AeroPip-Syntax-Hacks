import Link from "next/link";
import { DrawnMark, RollingDashes } from "./Marks";

const base =
  "relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-button font-semibold transition-[transform,background-color,box-shadow,color] duration-100 ease-out-soft active:translate-y-0.5 active:shadow-none disabled:pointer-events-none disabled:bg-card disabled:text-muted disabled:shadow-sunk";

const variants = {
  primary: "bg-sign text-on-sign shadow-press hover:bg-link",
  dark: "bg-ink text-ground shadow-press hover:bg-white",
  inverse: "bg-on-sign text-sign shadow-card hover:bg-ground",
  secondary: "bg-key text-ink shadow-card hover:bg-shape",
  success: "bg-good text-on-good shadow-press hover:bg-good/90",
  danger: "bg-bad text-on-bad shadow-press hover:bg-bad/90",
  ghost: "text-ink hover:bg-key",
};

const sizes = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-5 text-[0.95rem]",
  lg: "h-14 px-7 text-base",
};

export function buttonClasses({ variant = "primary", size = "md", block = false, className = "" } = {}) {
  return `${base} ${variants[variant]} ${sizes[size]} ${block ? "w-full" : ""} ${className}`;
}

/**
 * `status` is for buttons that take a moment: "working" shows `labels[0]` and can't be pressed twice, "done" turns
 * green and shows `labels[1]`.
 */
export function Button({ variant, size, block, className, href, prefetch, children, type = "button", status, labels, onClick, ...rest }) {
  const classes = buttonClasses({ variant: status === "done" ? "success" : variant, size, block, className });
  if (href) {
    return (
      <Link href={href} prefetch={prefetch} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button type={status ? "button" : type} aria-disabled={status ? true : undefined} onClick={status ? undefined : onClick} className={classes} {...rest}>
      {status === "working" && <RollingDashes />}
      {status === "done" && <DrawnMark right />}
      {status ? labels[status === "done" ? 1 : 0] : children}
    </button>
  );
}
