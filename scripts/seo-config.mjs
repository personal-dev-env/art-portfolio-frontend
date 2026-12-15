export const artistName = 'Saman Srikantha';
export const title = 'Saman Srikantha | Artist & Art Teacher — 35 Years of Experience';
export const description = 'Meet Saman Srikantha, an artist and art teacher with 35 years of experience and former main artist for Mihira and Budusarana newspapers. Explore art and classes.';
export const defaultSiteUrl = 'https://samansrikantha.vercel.app';
export const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
export const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export function getSiteUrl(value = defaultSiteUrl) {
  const url = new URL(value.trim() || defaultSiteUrl);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw new Error('VITE_SITE_URL must be the public website origin, without a path, credentials, query, or fragment.');
  return url.origin;
}

export function structuredData(siteUrl, artistImage) {
  const personId = `${siteUrl}/#saman-srikantha`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${siteUrl}/#website`, url: `${siteUrl}/`, name: 'Saman Srikantha — Artist & Art Teacher', inLanguage: 'en', publisher: { '@id': personId } },
      { '@type': 'ProfilePage', '@id': `${siteUrl}/#webpage`, url: `${siteUrl}/`, name: title, description, inLanguage: 'en', isPartOf: { '@id': `${siteUrl}/#website` }, mainEntity: { '@id': personId } },
      { '@type': 'Person', '@id': personId, name: artistName, url: `${siteUrl}/`, jobTitle: ['Artist', 'Art teacher'], description: 'Artist and art teacher with 35 years of teaching experience. Former main artist for Mihira and Budusarana newspapers.', knowsAbout: ['Painting', 'Drawing', 'Art education'], ...(typeof artistImage === 'string' && artistImage.startsWith('https://') ? { image: artistImage } : {}) }
    ]
  };
}

export function renderSeoHead({ siteUrl = defaultSiteUrl, verification = '', artistImage, admin = false, preview = false } = {}) {
  const canonical = `${siteUrl}/`;
  if (admin) return '<title>Studio Admin | Saman Srikantha</title>\n<meta name="robots" content="noindex, nofollow" />';
  const image = `${siteUrl}/images/og-saman-srikantha.png`;
  return `<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<meta name="author" content="Saman Srikantha" />
<meta name="robots" content="${preview ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />
<link rel="canonical" href="${escapeHtml(canonical)}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Saman Srikantha" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:url" content="${escapeHtml(canonical)}" />
<meta property="og:image" content="${escapeHtml(image)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Saman Srikantha — artist and art teacher with 35 years of experience" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(title)}" />
<meta name="twitter:description" content="${escapeHtml(description)}" />
<meta name="twitter:image" content="${escapeHtml(image)}" />
<meta name="twitter:image:alt" content="Saman Srikantha — artist and art teacher" />
${verification ? `<meta name="google-site-verification" content="${escapeHtml(verification)}" />` : ''}
<script type="application/ld+json">${safeJson(structuredData(siteUrl, artistImage))}</script>`;
}

export const replaceSeoHead = (html, head) => html.replace(/<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/, `<!--seo-head-start-->\n${head}\n<!--seo-head-end-->`);
