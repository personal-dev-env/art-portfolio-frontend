import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { loadEnv } from 'vite';
import sharp from 'sharp';
import { render } from '../.ssr/entry-server.js';
import { getSiteUrl, renderSeoHead, replaceSeoHead, safeJson, escapeHtml } from './seo-config.mjs';

const env = loadEnv('production', process.cwd(), 'VITE_');
const siteUrl = getSiteUrl(env.VITE_SITE_URL);
const preview = process.env.VERCEL_ENV === 'preview';
const template = await readFile('dist/index.html', 'utf8');
const api = (env.VITE_API_URL?.trim() || 'https://art-portfolio-backend-two.vercel.app').replace(/\/+$/, '');

// This is optional: editorial content must remain indexable even if the API is down.
let portfolio = null;
try {
  const response = await fetch(`${api}/api/portfolio`, { signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error('API unavailable');
  const value = await response.json();
  if (!Array.isArray(value.classes) || !Array.isArray(value.artworks) || !Array.isArray(value.categories) || typeof value.profile?.artistImage !== 'string') throw new Error('Invalid portfolio response');
  portfolio = value;
} catch {
  console.warn('SEO build: API snapshot unavailable. Artist biography is still pre-rendered; gallery data will load in the browser.');
}

let html = replaceSeoHead(template, renderSeoHead({ siteUrl, verification: env.VITE_GOOGLE_SITE_VERIFICATION, preview, artistImage: portfolio?.profile.artistImage }));
if (!html.includes('<div id="root"></div>')) throw new Error('Cannot find React root for pre-rendering.');
html = html.replace('<div id="root"></div>', `<div id="root">${render(portfolio)}</div>`);
if (portfolio) html = html.replace('</body>', `<script id="portfolio-data" type="application/json">${safeJson(portfolio)}</script>\n</body>`);
await writeFile('dist/index.html', html);

await mkdir('dist/admin', { recursive: true });
await writeFile('dist/admin/index.html', replaceSeoHead(template, renderSeoHead({ admin: true })));
// Allow crawlers to read the admin noindex header/meta rather than blocking that instruction.
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeHtml(siteUrl)}/</loc></url></urlset>\n`);

// A typographic sharing card, without presenting a sample image as the real artist.
await mkdir('dist/images', { recursive: true });
const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#faf7f1"/><rect x="36" y="36" width="1128" height="558" rx="8" fill="none" stroke="#d8cfbe"/>
<path d="M94 130q45-13 94 0q-47 12-94 0" fill="#b45e3e"/>
<text x="96" y="218" fill="#203c2f" font-family="Georgia,serif" font-size="78">Saman Srikantha</text>
<text x="100" y="276" fill="#5f6e5a" font-family="sans-serif" font-size="24" letter-spacing="4">ARTIST &amp; ART TEACHER</text>
<text x="96" y="372" fill="#b45e3e" font-family="Georgia,serif" font-size="47" font-style="italic">35 years of teaching experience.</text>
<text x="100" y="430" fill="#57644f" font-family="sans-serif" font-size="22">Former main artist · Mihira &amp; Budusarana newspapers</text>
<line x1="100" y1="480" x2="1100" y2="480" stroke="#d8cfbe"/>
<text x="100" y="529" fill="#203c2f" font-family="sans-serif" font-size="20">Original art. Shared knowledge. A little more colour.</text>
</svg>`;
await sharp(Buffer.from(card)).png().toFile('dist/images/og-saman-srikantha.png');
console.log(`SEO build: pre-rendered homepage${portfolio ? ' with gallery snapshot' : ''}, admin noindex page, sitemap, robots.txt, and sharing image for ${siteUrl}.`);
