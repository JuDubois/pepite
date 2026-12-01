// Petit message pendant le chargement des données dans le navigateur.
export default function Loading({ label = "Le ciel se prépare…" }: { label?: string }) {
  return (
    <p role="status" className="py-10 text-center font-quote text-xl text-ink-muted italic">
      {label}
    </p>
  );
}
