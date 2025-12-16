// src/routes/+layout.server.ts
import type { LayoutServerLoad } from './$types';
import { env } from '$env/dynamic/private';

export const load: LayoutServerLoad = async ({ locals }) => {
    return {
        userId: locals.userId,
        // Pass the env variable to the client, defaulting if missing
        backendEndpoint: env.BACKEND_ENDPOINT
    };
};