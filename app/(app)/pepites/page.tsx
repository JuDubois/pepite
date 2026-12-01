import PepitesView from "@/components/PepitesView";
import { requireUser } from "@/lib/supabase/require-user";

export default async function Pepites({
  searchParams,
}: {
  searchParams: Promise<{ ajoutee?: string | string[]; erreur?: string | string[] }>;
}) {
  const { ajoutee, erreur } = await searchParams;
  const { supabase } = await requireUser();

  const { data, error } = await supabase
    .from("pepites")
    .select("id, content, format, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <PepitesView
      pepites={data ?? []}
      justAdded={ajoutee === "1"}
      errorMessage={
        error
          ? "Tes pépites n’ont pas pu être chargées. Recharge la page dans un instant."
          : erreur === "suppression"
            ? "La pépite n’a pas pu être supprimée. Réessaie dans un instant."
            : null
      }
    />
  );
}
