import Link from "next/link";
import Icon from "@/components/Icon";
import NewPepiteForm from "@/components/NewPepiteForm";

export default function NouvellePepite() {
  return (
    <>
      <Link href="/" className="flex w-fit items-center gap-1 font-bold text-ink-muted">
        <Icon name="left" size={18} />
        Accueil
      </Link>
      <NewPepiteForm />
    </>
  );
}
