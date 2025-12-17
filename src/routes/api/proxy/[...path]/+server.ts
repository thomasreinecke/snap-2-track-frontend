// src/routes/api/proxy/[...path]/+server.ts
import { env } from '$env/dynamic/private';
import type { RequestHandler } from './$types';

// The Backend URL is now a secret known only to the server
const BASE_URL = env.BACKEND_ENDPOINT || 'http://localhost:8000';
const API_KEY = env.API_KEY || '';

// Proxy Handler: Intercepts request -> Adds Key -> Forwards to Internal Backend
const proxy: RequestHandler = async ({ request, params }) => {
    const path = params.path;
    const urlObj = new URL(request.url);
    
    // FIX: Do not append '/api/' manually. 
    // The client already includes 'api/...' in the path, so we just append params.path directly.
    const targetUrl = `${BASE_URL}/${path}${urlObj.search}`;

    const headers = new Headers(request.headers);
    headers.delete('host');
    headers.delete('connection');
    headers.delete('origin'); 
    headers.set('X-API-Key', API_KEY);

    try {
        const response = await fetch(targetUrl, {
            method: request.method,
            headers,
            // @ts-ignore: Node.js fetch requires 'duplex' for streaming bodies
            duplex: 'half',
            body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body
        });

        return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: response.headers
        });
    } catch (e) {
        console.error("❌ Proxy Error - Check BACKEND_ENDPOINT in .env", e);
        return new Response(JSON.stringify({ error: "Backend unavailable" }), { status: 502 });
    }
};

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;