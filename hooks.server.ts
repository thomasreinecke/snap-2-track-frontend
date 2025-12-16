// src/hooks.server.ts
import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
    // We are now handling auth purely client-side via LocalStorage
    // ensuring no server-side cookie complexity blocks the MVP.
    const response = await resolve(event);
    return response;
};