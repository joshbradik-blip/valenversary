import type { APIRoute } from 'astro';
import games from '../data/games.json';
import { listProducts } from '../lib/printful';

// XML sitemap: storefront pages, live Printful products and every Game Night scorekeeper.
export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://ourvalenversary.com')).origin;
  const urls: { loc: string; priority: string; changefreq: string }[] = [
    { loc: '/', priority: '1.0', changefreq: 'weekly' },
    { loc: '/shop', priority: '0.9', changefreq: 'weekly' },
    { loc: '/games/', priority: '0.9', changefreq: 'monthly' },
    ...games.map((g) => ({ loc: `/games/${g.slug}/`, priority: '0.7', changefreq: 'monthly' })),
  ];
  try {
    for (const p of await listProducts()) urls.push({ loc: `/product/${p.id}`, priority: '0.8', changefreq: 'weekly' });
  } catch (err) {
    console.error('sitemap: products unavailable', err);
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${origin}${u.loc}</loc><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  });
};
