import BottomNav from "@/components/BottomNav";
import { requireUser } from "@/lib/supabase/require-user";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();

  return (
    <>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-4 pb-32">
        {children}
      </main>
      <BottomNav />
    </>
  );
}
