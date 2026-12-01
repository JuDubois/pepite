"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getSupabase } from "@/lib/supabase/client";

type Session = { userId: string; email: string | null };

const SessionContext = createContext<Session | null>(null);

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession doit être utilisé dans SessionGate.");
  return session;
}

// Protège les écrans connectés : sans session, retour à la connexion.
// Les données restent protégées par les règles RLS de Supabase.
export default function SessionGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const supabase = getSupabase();

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user) setSession({ userId: user.id, email: user.email ?? null });
      else router.replace("/connexion/");
    });

    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === "SIGNED_OUT" || !next) {
        router.replace("/connexion/");
        return;
      }
      setSession({ userId: next.user.id, email: next.user.email ?? null });
    });

    return () => data.subscription.unsubscribe();
  }, [router]);

  if (!session) return null;

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}
