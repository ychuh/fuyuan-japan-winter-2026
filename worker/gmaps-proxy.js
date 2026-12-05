/**
 * Optional Cloudflare Worker CORS proxy for sub-second Google Maps Saved List sync.
 *
 * Deploy free on Cloudflare Workers (100,000 req/day free tier):
 *   1. Create a Worker in Cloudflare Dashboard and paste this file.
 *   2. Optionally set env var DEFAULT_LIST_ID (defaults to ZUUgQ5KNEnp5emVGWnfCRw).
 *   3. Paste your Worker URL (e.g. https://gmaps-sync.yourname.workers.dev)
 *      into the PWA's「同步設定」modal for instant live sync from your phone.
 */

const DEFAULT_LIST_ID = 'ZUUgQ5KNEnp5emVGWnfCRw';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }
    if (request.method !== 'GET') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    const reqUrl = new URL(request.url);
    const listId = (reqUrl.searchParams.get('id') || env?.DEFAULT_LIST_ID || DEFAULT_LIST_ID).trim();
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(listId)) {
      return new Response(JSON.stringify({ error: 'Invalid list id' }), {
        status: 400,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
      });
    }

    const upstream =
      `https://www.google.com/maps/preview/entitylist/getlist` +
      `?authuser=0&hl=zh-TW&gl=tw&pb=!1m1!1s${encodeURIComponent(listId)}!2e2!3e2!4i500!16b1`;

    try {
      const res = await fetch(upstream, {
        headers: { 'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8' },
        cf: { cacheTtl: 30, cacheEverything: true },
      });
      if (!res.ok) {
        return new Response(JSON.stringify({ error: `Upstream HTTP ${res.status}` }), {
          status: 502,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
        });
      }
      const body = await res.text();
      return new Response(body, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=30',
        },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: String(err?.message || err) }), {
        status: 502,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json; charset=utf-8' },
      });
    }
  },
};
