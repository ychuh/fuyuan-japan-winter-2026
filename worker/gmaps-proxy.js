/**
 * Optional Cloudflare Worker CORS Proxy for Sub-Second Google My Maps Live Sync
 * Deploy for free on Cloudflare Workers (100k req/day free tier), then paste the
 * Worker URL into the PWA's「同步設定」modal for instant phone-side sync.
 */

const DEFAULT_MYMAPS_ID = '1wgTf_b6xifPFz2_o8vpu5dRLdVTpwsU';

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    const reqUrl = new URL(request.url);
    const mid = (reqUrl.searchParams.get('mid') || reqUrl.searchParams.get('id') || DEFAULT_MYMAPS_ID).trim();
    const upstream = `https://www.google.com/maps/d/kml?mid=${encodeURIComponent(mid)}&forcekml=1`;

    const res = await fetch(upstream, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; FuyuanTravelSync/2.0)',
        'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8',
      },
      cf: { cacheTtl: 30, cacheEverything: true },
    });

    const body = await res.text();
    return new Response(body, {
      status: res.status,
      headers: {
        'Content-Type': 'application/vnd.google-earth.kml+xml; charset=UTF-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=30',
      },
    });
  },
};
