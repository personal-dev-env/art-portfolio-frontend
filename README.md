# Saman Srikantha — artist portfolio

Independent React + TypeScript + Vite application. Requires Node.js 22+.

```sh
npm install
cp .env.example .env
npm run dev
```

On PowerShell use `Copy-Item .env.example .env`. Open http://localhost:5173 and run the backend separately on port 4000.

`npm run build` checks TypeScript and builds to `dist/`. `npm run preview` previews that build locally. Set `VITE_API_URL` **before building** to override the backend URL. If it is missing, empty, or whitespace-only, the public portfolio and admin use `https://art-portfolio-backend-two.vercel.app`. For local backend development, set `VITE_API_URL=http://localhost:4000`. Deploy `dist/` to any static host. The backend allows CORS requests from all origins, including the local preview server.

## Customization

Edit `src/App.tsx` for the teacher biography and page copy. `src/styles.css` provides base styles, `src/hero.css` styles the masthead and hero, and `src/sections.css` styles the story, classes, gallery, contact form, and footer. Class and gallery data come from the backend. The biography includes the owner-provided 35 years of teaching experience and former main-artist roles at Mihira and Budusarana newspapers. The artwork listings use illustrative Unsplash images; replace those with the teacher's own artwork and confirmed class details before publishing. Google Fonts and Unsplash images require an internet connection. The locally stored studio collage is generated illustrative imagery. Its optimized WebP version is used for display until an actual artist portrait is uploaded through admin.

The gallery supports category filters and artwork previews in a native modal dialog. Use Escape, the close button, or the backdrop to dismiss a preview. Class inquiry links preselect the requested class, and the contact form saves inquiries through the API with error and success feedback. Classes and the gallery include loading, empty, and retry states. An inquiry is a request, not a confirmed booking.

## Studio admin

Open `/admin` (or the Studio admin footer link) to sign in. Use `ADMIN_USERNAME` and `ADMIN_PASSWORD` from the **backend** `.env` file. The local configuration uses the `admin` username. Do not put the admin password or Cloudinary credentials in this frontend or in `VITE_` variables.

The admin workspace supports uploading/replacing/removing the artist portrait, creating categories, uploading artwork to a selected category, and deleting artwork or empty categories. Categories automatically appear as public gallery filters. The portrait appears in the hero collage and story section. Use a centred vertical portrait for the best crop. Upload JPEG, PNG, or WebP files, up to 10 MB and 25 megapixels; processing and Cloudinary storage happen through authenticated backend endpoints. Each upload publishes immediately. Deletion prompts ask for confirmation.

Sessions last up to eight hours. The session token and expiration are saved in local storage so refreshing or reopening the page keeps you signed in. Expired or server-rejected sessions are cleared automatically. Sign out removes the stored session, revokes it server-side, and signs out other open admin tabs. Passwords are never saved in local storage. If browser storage is unavailable, the session works in memory until refresh. Reload the public portfolio to see changes made in another tab. Uploaded image files are held in memory during processing; MongoDB stores records and Cloudinary stores the images.

The production build generates a pre-rendered `index.html` and a separate `admin/index.html` with noindex metadata. The backend stores admin sessions in MongoDB so they survive server restarts and work across Vercel instances. The included `vercel.json` selects Vite, builds with `npm run build`, serves `dist`, and routes `/admin` and `/admin/` to the admin document. Unknown public paths are left as real 404s rather than duplicate homepage responses.

For Vercel, set the frontend project's Root Directory to the directory containing this `package.json` and `vercel.json`: `.` for a frontend-only repository, or `frontend` for the full workspace. Commit and push `vercel.json` to the frontend repository and redeploy the **frontend** project. Deploying only the backend does not apply frontend routing changes. The configuration file belongs in the project root, outside `dist`. See [Vercel's Vite SPA routing documentation](https://vercel.com/docs/frameworks/frontend/vite#using-vite-to-make-spas).

This folder is ready to be the root of its own repository. It does not depend on files outside this folder.




## SEO and search indexing

The canonical public address defaults to `https://samansrikantha.vercel.app/`. Set `VITE_SITE_URL` to the public origin before building if using a custom domain. It must have no path/query/fragment. `VITE_GOOGLE_SITE_VERIFICATION` optionally supplies a Google Search Console HTML verification token. These are public metadata values, not backend credentials.

`npm run build` builds the browser app and a temporary server-rendering bundle in `.ssr/`, then generates:

- A homepage with the complete artist biography in its HTML, not an empty JavaScript shell. The browser hydrates this markup and continues to fetch current gallery content.
- A best-effort snapshot of public API classes, artwork, and the artist photo. If the configured API is unavailable, the build still succeeds with the biography; gallery content loads in the browser. This snapshot is public content only. Rebuild to refresh the static gallery snapshot after admin changes; the browser still reads live API data on every visit.
- A unique title/description, canonical link, Open Graph/Twitter metadata, and linked Person, ProfilePage, and WebSite JSON-LD.
- `robots.txt` and `sitemap.xml` containing the canonical homepage. Section anchors are not separate pages. Admin URLs are excluded from the sitemap and receive both a noindex document and Vercel `X-Robots-Tag` headers. Crawling is allowed so search engines can read those noindex instructions.
- A 1200×630 social-sharing card at `/images/og-saman-srikantha.png`. Only a real uploaded artist photo is used as the Person schema image when available in the build snapshot.

`npm run check:seo` checks the generated metadata, structured data, crawlable biography, sitemap, image dimensions, snapshot escaping, and admin noindex output. Run it after `npm run build`. Vercel preview deployments receive noindex homepage metadata; production deployments allow indexing.

After publishing:

1. Confirm the homepage, `/robots.txt` (plain text), and `/sitemap.xml` (XML) return HTTP 200. A catch-all HTML page at the sitemap URL is not a sitemap.
2. Add `https://samansrikantha.vercel.app/` as a URL-prefix property in [Google Search Console](https://search.google.com/search-console). Copy its HTML tag verification token into `VITE_GOOGLE_SITE_VERIFICATION`, rebuild/redeploy, then verify ownership.
3. Submit `https://samansrikantha.vercel.app/sitemap.xml`. Use URL Inspection to test the homepage and request indexing. Recheck search impressions and queries after Google recrawls.
4. Add genuine links to the portfolio from the artist's existing social profiles and relevant publication/artist pages. For local class searches, add confirmed class location, schedule, contact details, and supported languages when available; none are invented by this implementation.

SEO improves discoverability but cannot guarantee first position for a name or related query. Search rankings depend on indexing, relevance, competition and other signals. References: [Google Search Essentials](https://developers.google.com/search/docs/essentials), [JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), and [Sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
