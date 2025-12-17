// src/routes/+layout.server.ts
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
    return {
        userId: locals.userId,
        // CLIENT CONFIG:
        // The browser is told to talk to the Node.js Proxy Route, NOT the Python backend.
        // This keeps the Python IP and API Key completely hidden from the user.
        backendEndpoint: '/api/proxy'
    };
};