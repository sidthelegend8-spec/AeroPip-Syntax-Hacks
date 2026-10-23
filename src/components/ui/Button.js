import Link from "next/link";

const base =
  "relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-display font-semibold tracking-wide transition-[transform,background-color,box-shadow,color] duration-150 ease-out-soft focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-sky disabled:pointer-events-none disabled:opacity-50 active:translate-y-px";

const variants = {
  primary: "bg-sky text-navy shadow-press hover:bg-[color-mix(in_srgb,#46b8ff_88%,white)]",
  dark: "bg-navy text-cloud shadow-press hover:bg-navy-800",
  amber: "bg-amber text-navy shadow-press hover:bg-[color-mix(in_srgb,#ffb547_88%,white)]",
  success: "bg-success text-white shadow-press hover:bg-[color-mix(in_srgb,#20836b_90%,white)]",
  danger: "bg-alert text-white shadow-press hover:bg-[color-mix(in_srgb,#c54d4d_90%,white)]",
  secondary: "bg-white text-navy ring-1 ring-inset ring-line-strong hover:bg-mist",
  ghost: "bg-transparent text-navy hover:bg-mist",
  "ghost-light": "bg-transparent text-cloud hover:bg-white/10",
};

const sizes = {
  sm: "h-10 rounded-[0.75rem] px-4 text-sm",
  md: "h-12 rounded-control px-5 text-[0.95rem]",
  lg: "h-14 rounded-control px-7 text-base uppercase tracking-[0.08em]",
};

export function buttonClasses({ variant = "primary", size = "md", block = false, className = "" } = {}) {
  return `${base} ${variants[variant]} ${sizes[size]} ${block ? "w-full" : ""} ${className}`;
}

export function Button({ variant, size, block, className, href, prefetch, children, type = "button", ...rest }) {
  const classes = buttonClasses({ variant, size, block, className });
  if (href) {
    return (
      <Link href={href} prefetch={prefetch} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}
