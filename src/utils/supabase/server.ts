import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const createClient = (cookieStore: Awaited<ReturnType<typeof cookies>>) => {
  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ CRITICAL: Supabase URL or Key is missing from Environment Variables!')
  }

  return createServerClient(
    supabaseUrl || 'https://placeholder.supabase.co', // Use placeholder to avoid crash during compile/init
    supabaseKey || 'placeholder',
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    },
  );
};

/**
 * Returns the currently authenticated user, cached per request using React cache().
 * Calling this multiple times in the same request lifecycle makes only ONE network
 * call to Supabase Auth, preventing 429 rate-limit errors from prefetch storms.
 */
export const getAuthenticatedUser = cache(async () => {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data: { user }, error } = await supabase.auth.getUser();
  return { user, supabase, error };
});
