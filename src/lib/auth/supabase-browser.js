// The one Supabase client in the browser, used for Google sign-in (and by the optional Supabase
// progress store). It is loaded on demand so pages that never touch accounts don't pay for it.

export function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && publishableKey ? { url, publishableKey } : null;
}

let clientPromise = null;

export function getSupabase() {
  const env = supabaseEnv();
  if (!env || typeof window === "undefined") return Promise.resolve(null);
  clientPromise ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(env.url, env.publishableKey, {
      auth: {
        flowType: "pkce",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false, // the /auth/callback page exchanges the code itself
        storageKey: "contrail.auth",
      },
    }),
  );
  return clientPromise;
}

/** Public auth settings: tells us whether Google sign-in has been switched on in Supabase. */
export async function fetchAuthSettings() {
  const env = supabaseEnv();
  if (!env) return null;
  const res = await fetch(`${env.url}/auth/v1/settings`, { headers: { apikey: env.publishableKey } });
  if (!res.ok) throw new Error(`Auth settings returned ${res.status}`);
  return res.json();
}
