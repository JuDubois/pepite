const MONTHS = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
];

type BirthdayFieldsProps = {
  day: number | null;
  month: number | null;
  // Distingue les champs de plusieurs formulaires sur la même page.
  idPrefix: string;
};

// Jour et mois de naissance, sans l’année : c’est tout ce qu’il faut pour le signe.
export default function BirthdayFields({ day, month, idPrefix }: BirthdayFieldsProps) {
  const selectClass = "rounded-2xl border-2 border-outline-soft bg-card px-3 py-2";
  return (
    <div className="flex gap-2">
      <label htmlFor={`${idPrefix}-day`} className="sr-only">
        Jour de naissance
      </label>
      <select id={`${idPrefix}-day`} name="birth_day" defaultValue={day ?? ""} className={`${selectClass} flex-1`}>
        <option value="">Jour</option>
        {Array.from({ length: 31 }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
      <label htmlFor={`${idPrefix}-month`} className="sr-only">
        Mois de naissance
      </label>
      <select id={`${idPrefix}-month`} name="birth_month" defaultValue={month ?? ""} className={`${selectClass} flex-[2]`}>
        <option value="">Mois</option>
        {MONTHS.map((name, i) => (
          <option key={name} value={i + 1}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}
