// Where to send someone after Google sign-in. Only same-site paths are allowed, so a crafted link
// can't bounce a learner to another website after they sign in.

export const NEXT_KEY = "contrail.auth.next";
export const DEFAULT_NEXT = "/learn";

export function safeNextPath(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return DEFAULT_NEXT;
  if (value.startsWith("/auth/")) return DEFAULT_NEXT;
  return value;
}
