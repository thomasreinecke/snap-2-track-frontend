// src/lib/i18n.svelte.ts
export type Language = 'en' | 'de';

const translations = {
    en: {
        slogan: "Nutrition Tracking Without Tracking",
        subtitle: "Snap-2-Track can make mistakes. Check important info.",
        placeholder: "Message...",
        history: "History",
        chat: "Chat",
        profile: "Profile",
        settings: "Settings",
        resetUser: "Reset Data",
        deleteMeal: "Delete this meal?",
        deleteConfirm: "This will permanently remove the meal entry and chat history.",
        resetConfirm: "All your history and chats will be permanently deleted. This cannot be undone.",
        cancel: "Cancel",
        delete: "Delete",
        save: "Save",
        editNutrition: "Edit Nutrition",
        calories: "Calories (kcal)",
        protein: "Protein",
        carbs: "Carbs",
        fat: "Fat",
        fiber: "Fiber",
        tryExample: "Try these examples",
        uploading: "Analyzing...",
        noHistory: "No history yet",
        edited: "Edited",
        // UPDATED TRANSLATION
        fixAndRate: "Change & Rate", 
        accuracyFeedback: "Accuracy Feedback",
        accurate: "Accurate",
        inaccurate: "Inaccurate",
        feedbackPlaceholder: "Why was the AI wrong? (e.g. missed the sauce)",
        examples: {
            breakfast: "Classic Breakfast",
            burger: "Burger & Fries",
            pasta: "Mediterranean Pasta"
        }
    },
    de: {
        slogan: "Ernährungstracking ohne Tracking",
        subtitle: "Snap-2-Track kann Fehler machen. Überprüfe wichtige Infos.",
        placeholder: "Nachricht...",
        history: "Verlauf",
        chat: "Chat",
        profile: "Profil",
        settings: "Einstellungen",
        resetUser: "Daten zurücksetzen",
        deleteMeal: "Mahlzeit löschen?",
        deleteConfirm: "Dies löscht den Eintrag und den Chatverlauf dauerhaft.",
        resetConfirm: "Alle Verläufe und Chats werden dauerhaft gelöscht. Dies kann nicht rückgängig gemacht werden.",
        cancel: "Abbrechen",
        delete: "Löschen",
        save: "Speichern",
        editNutrition: "Nährwerte bearbeiten",
        calories: "Kalorien (kcal)",
        protein: "Protein",
        carbs: "Kohlenhydrate",
        fat: "Fett",
        fiber: "Ballaststoffe",
        tryExample: "Versuche diese Beispiele",
        uploading: "Analysiere...",
        noHistory: "Noch kein Verlauf",
        edited: "Bearbeitet",
        // UPDATED TRANSLATION
        fixAndRate: "Ändern & Bewerten",
        accuracyFeedback: "Genauigkeits-Feedback",
        accurate: "Akkurat",
        inaccurate: "Ungenau",
        feedbackPlaceholder: "Warum lag die KI falsch? (z.B. Soße übersehen)",
        examples: {
            breakfast: "Klassisches Frühstück",
            burger: "Burger & Pommes",
            pasta: "Pasta Mediterran"
        }
    }
};

export const i18nState = $state({
    language: 'en' as Language
});

export function t(key: keyof typeof translations['en'] | string, nested?: string) {
    const dict = translations[i18nState.language];
    if (nested && dict.examples) {
        // @ts-ignore
        return dict.examples[nested] || nested;
    }
    // @ts-ignore
    return dict[key] || key;
}

export function setLanguage(lang: Language) {
    i18nState.language = lang;
}