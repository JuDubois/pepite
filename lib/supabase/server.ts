import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
        throw new Error("La configuration Supabase est manquante.");
    }

    const cookieStore = await cookies();

    return createServerClient(supabaseUrl, supabaseKey, {
        cookies: {
            getAll() {
                return cookieStore.getAll();
            },

            setAll(cookiesToSet) {
                try {
                    for (const cookie of cookiesToSet) {
                        cookieStore.set(cookie.name, cookie.value, cookie.options);
                    }
                } catch {
                    // Pendant le rendu d’un Server Component,
                    // les cookies sont accessibles en lecture uniquement.
                    // Le Proxy prendra en charge le renouvellement de session.
                }
            },
        },
    });

}