// Where to send someone after Google sign-in. Only same-site paths are allowed, so a crafted link
// can't bounce a learner to another website after they sign in.

export const NEXT_KEY = "contrail.auth.next";
export const DEFAULT_NEXT = "/learn";

const HERE = "https://here.invalid";

export function safeNextPath(value) {
  if (typeof value !== "string" || !value.startsWith("/") || !URL.canParse(value, HERE)) return DEFAULT_NEXT;
  // Read it the way a browser would: it drops tabs and turns "\" into "/", so "/\t/evil.example" is another website.
  const url = new URL(value, HERE);
  if (url.origin !== HERE || url.pathname.startsWith("//") || url.pathname.startsWith("/auth/")) return DEFAULT_NEXT;
  return url.pathname + url.search + url.hash;
}
