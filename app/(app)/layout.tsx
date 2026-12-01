import AppBar from "@/components/AppBar";
import BottomNav from "@/components/BottomNav";
import SessionGate from "@/components/SessionGate";
import SplashScreen from "@/components/SplashScreen";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SessionGate>
        <div className="mx-auto w-full max-w-md px-4 pt-4">
          <AppBar />
        </div>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-4 pt-5 pb-32">{children}</main>
        <BottomNav />
      </SessionGate>
      <SplashScreen />
    </>
  );
}
