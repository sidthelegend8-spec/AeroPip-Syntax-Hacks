import { SITE } from "@/lib/seo";

/** Lets phones and computers add PilotPip as an app. iPhones only show Pip's calls from there. */
export default function manifest() {
  const icon = (file, size, purpose) => ({ src: `/icons/${file}.png`, sizes: `${size}x${size}`, type: "image/png", purpose });
  return {
    id: "/learn",
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.description,
    start_url: "/learn",
    scope: "/",
    display: "standalone",
    background_color: "#151617",
    theme_color: "#151617",
    icons: [icon("pip-192", 192, "any"), icon("pip-512", 512, "any"), icon("pip-maskable-512", 512, "maskable")],
  };
}
