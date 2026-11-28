"use client";

import { useState, type SubmitEvent } from "react";
import type { Pepite } from "@/lib/pepite-storage";

export default function PepitePrompt() {
    const [isPromptVisible, setIsPromptVisible] = useState(false);
    const [content, setContent] = useState("");
    const [pepites, setPepites] = useState<Pepite[]>([]);

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const trimmedContent = content.trim();

        if (!trimmedContent) return;

        const newPepite = {
            id: crypto.randomUUID(),
            content: trimmedContent
        };

        setPepites((previous) => [...previous, newPepite]);
        setContent("");
    }

    return (
        <div>
            <h2>Mes pépites</h2>
            {pepites.map((pepite) => (
                <p key={pepite.id}>{pepite.content}</p>
            ))}
            {isPromptVisible ? (
                <form onSubmit={handleSubmit}>
                    <label>
                        Quel petit moment aimerais-tu garder aujourd’hui ?
                        <textarea rows={4} value={content} onChange={(event) => setContent(event.target.value)} />
                    </label>
                    <p>{content.length} caractères</p>
                    <button type="submit">Enregistrer</button>
                </form>
            ) : (
                <button type="button" onClick={() => setIsPromptVisible(true)}>
                    Garder une pépite
                </button>
            )}
        </div>
    );
}