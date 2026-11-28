export type Pepite = {
    id: string;
    content: string;
};

const STORAGE_KEY = "pepite:pepites";

export function readPepites(): Pepite[] {
    const storedValue = localStorage.getItem(STORAGE_KEY);

    if (storedValue === null) return [];

    const data: unknown = JSON.parse(storedValue);

    if (
        !Array.isArray(data) ||
        !data.every(
            (item) =>
                typeof item === "object" &&
                item !== null &&
                "id" in item &&
                typeof item.id === "string" &&
                "content" in item &&
                typeof item.content === "string"
        )
    ) {
        throw new Error("Le format des pépites sauvegardées est invalide.");
    }

    return data;
}

export function savePepites(pepites: Pepite[]): void {
  const json = JSON.stringify(pepites);
  localStorage.setItem(STORAGE_KEY, json);
}