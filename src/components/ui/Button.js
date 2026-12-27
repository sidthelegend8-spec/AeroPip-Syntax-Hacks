import Link from "next/link";

const SHAPE =
  "inline-flex select-none items-center justify-center gap-2 rounded-button text-center font-semibold leading-tight transition duration-100 active:translate-y-0.5 active:shadow-none disabled:pointer-events-none disabled:bg-card disabled:text-muted disabled:shadow-sunk motion-reduce:transition-none";
const LOOKS = {
  primary: "bg-sign text-on-sign shadow-press hover:bg-link",
  secondary: "bg-key text-ink shadow-card hover:bg-shape",
  danger: "bg-bad text-on-bad shadow-press hover:bg-bad/90",
  ghost: "text-link hover:bg-key",
};
const SIZES = { sm: "min-h-11 px-4 py-2 text-sm", md: "min-h-12 px-5 py-2.5", lg: "min-h-14 px-7 py-3 text-lg" };

/** A button, or a link that looks like one when it has an `href`. */
export function Button({ look = "primary", size = "md", href, className = "", ...rest }) {
  const classes = `${SHAPE} ${LOOKS[look]} ${SIZES[size]} ${className}`;
  return href ? <Link href={href} className={classes} {...rest} /> : <button type="button" className={classes} {...rest} />;
}
