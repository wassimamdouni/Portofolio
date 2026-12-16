// Supabase settings from the environment (set by the Vercel Supabase
// integration; locally from .env.local via `vercel env pull`).

function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`${name} is not set. Run \`vercel env pull\` to get the Supabase keys.`);
  return value;
}

/** Project URL. Public: safe in the browser. */
export const supabaseUrl = () => required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);

/** Publishable (anon) key. Public: every request it makes is limited by RLS. */
export const supabasePublishableKey = () =>
  required(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
