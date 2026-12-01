import Link from "next/link";
import Icon from "@/components/Icon";
import NewPepiteForm from "@/components/NewPepiteForm";
import { loadCheckins } from "@/lib/supabase/checkins";
import { loadChildren } from "@/lib/supabase/children";
import { requireUser } from "@/lib/supabase/require-user";

export default async function NouvellePepite({
  searchParams,
}: {
  searchParams: Promise<{ pour?: string | string[] }>;
}) {
  const { pour } = await searchParams;
  const { supabase } = await requireUser();
  const [{ children }, { checkins }] = await Promise.all([loadChildren(supabase), loadCheckins(supabase)]);
  const hardDays = checkins.filter((checkin) => checkin.hardDay).map((checkin) => checkin.day);
  const initialChildId = children.some((child) => child.id === pour) ? (pour as string) : null;

  return (
    <>
      <Link href="/" className="flex w-fit items-center gap-1 font-bold text-ink-muted">
        <Icon name="left" size={18} />
        Accueil
      </Link>
      <NewPepiteForm kids={children} initialChildId={initialChildId} hardDays={hardDays} />
    </>
  );
}
