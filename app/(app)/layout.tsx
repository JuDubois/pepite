import AppBar from "@/components/AppBar";
import BottomNav from "@/components/BottomNav";
import SplashScreen from "@/components/SplashScreen";
import { requireUser } from "@/lib/supabase/require-user";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();

  return (
    <>
      <div className="mx-auto w-full max-w-md px-4 pt-4">
        <AppBar />
      </div>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-5 pb-32">{children}</main>
      <BottomNav />
      <SplashScreen />
    </>
  );
}
