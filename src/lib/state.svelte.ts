// src/lib/state.svelte.ts
export type Message = {
    id: string;
    sender: 'user' | 'bot';
    text?: string;
    imageUrl?: string;
    timestamp: Date;
    mealLabel?: string;
    mealId?: string;
    userRating?: string; // 'up' | 'down' | null
};

export type DayHistory = {
    date: string;
    totals: {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
        fiber: number;
    };
    meals: {
        id: string;
        time: string;
        name: string;
        calories: number;
        image_url?: string;
        friendly_id?: string;
        macros?: {
            protein: number;
            carbs: number;
            fat: number;
            fiber: number;
        };
        edited?: boolean;
        user_rating?: string;
        user_feedback_text?: string;
    }[];
};

export type AppState = {
    userId: string | null;
    messages: Message[];
    history: DayHistory[];
    currentTransactionId: string | null;
    isUploading: boolean;
    viewState: 'initializing' | 'landing' | 'dashboard';
    mobileTab: 'history' | 'chat' | 'profile';
};

export const appState = $state<AppState>({
    userId: null,
    messages: [],
    history: [],
    currentTransactionId: null,
    isUploading: false,
    viewState: 'initializing',
    mobileTab: 'chat'
});

export function initAuth() {
    const stored = localStorage.getItem('snap_user_id');
    if (stored) {
        appState.userId = stored;
    } else {
        const newId = crypto.randomUUID();
        localStorage.setItem('snap_user_id', newId);
        appState.userId = newId;
    }
    return appState.userId;
}

export function addMessage(msg: Message) {
    appState.messages.push(msg);
    if (appState.viewState !== 'dashboard') {
        appState.viewState = 'dashboard';
    }
}

export function setTransactionId(id: string) {
    appState.currentTransactionId = id;
}

export function setUploading(status: boolean) {
    appState.isUploading = status;
}

export function setHistory(data: DayHistory[]) {
    appState.history = data;
    if (data.length > 0 && appState.viewState !== 'dashboard') {
        appState.viewState = 'dashboard';
    }
}

export function setMessages(msgs: any[]) {
    appState.messages = msgs.map(m => ({
        ...m,
        timestamp: new Date(m.timestamp)
    }));
    
    if (appState.messages.length > 0 && appState.viewState !== 'dashboard') {
        appState.viewState = 'dashboard';
    }
}

export function resetState() {
    appState.messages = [];
    appState.history = [];
    appState.currentTransactionId = null;
    appState.isUploading = false;
    appState.viewState = 'landing';
    appState.mobileTab = 'chat';
}

export async function fetchHistory(userId: string, baseUrl: string) {
    try {
        const res = await fetch(`${baseUrl}/api/history/${userId}`);
        const data = await res.json();
        setHistory(data);
    } catch (e) {
        console.error("Failed to fetch history", e);
    }
}

export async function fetchChat(userId: string, baseUrl: string) {
    try {
        const res = await fetch(`${baseUrl}/api/chat/${userId}`);
        const data = await res.json();
        setMessages(data);
    } catch (e) {
        console.error("Failed to fetch chat", e);
    }
}