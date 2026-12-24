/**
 * Clean a page view before it is sent to Vercel Web Analytics: keep only the page address. The part after "?" or "#"
 * can hold a click id from a social app or a sign-in code, and the Privacy Policy promises it is never sent.
 */
export function withoutQuery(event) {
  return { ...event, url: event.url.split(/[?#]/)[0] };
}
