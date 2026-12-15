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

Edit `src/App.tsx` for the teacher biography and page copy. `src/styles.css` provides base styles, `src/hero.css` styles the masthead and hero, and `src/sections.css` styles the story, classes, gallery, contact form, and footer. Class and gallery data come from the backend. The biography is draft copy and the artwork listings use illustrative Unsplash images; replace these with the teacher's confirmed biography, artwork and class details before publishing. Google Fonts and Unsplash images require an internet connection. The locally stored `public/images/studio-collage.png` is generated illustrative imagery, not a photograph of the actual teacher or students.

The gallery supports category filters and artwork previews in a native modal dialog. Use Escape, the close button, or the backdrop to dismiss a preview. Class inquiry links preselect the requested class, and the contact form saves inquiries through the API with error and success feedback. Classes and the gallery include loading, empty, and retry states. An inquiry is a request, not a confirmed booking.

## Studio admin

Open `/admin` (or the Studio admin footer link) to sign in. Use `ADMIN_USERNAME` and `ADMIN_PASSWORD` from the **backend** `.env` file. The local configuration uses the `admin` username. Do not put the admin password or Cloudinary credentials in this frontend or in `VITE_` variables.

The admin workspace supports uploading/replacing/removing the artist portrait, creating categories, uploading artwork to a selected category, and deleting artwork or empty categories. Categories automatically appear as public gallery filters. The portrait appears in the hero collage and story section. Use a centred vertical portrait for the best crop. Upload JPEG, PNG, or WebP files, up to 10 MB and 25 megapixels; processing and Cloudinary storage happen through authenticated backend endpoints. Each upload publishes immediately. Deletion prompts ask for confirmation.

Sessions last up to eight hours. The session token and expiration are saved in local storage so refreshing or reopening the page keeps you signed in. Expired or server-rejected sessions are cleared automatically. Sign out removes the stored session, revokes it server-side, and signs out other open admin tabs. Passwords are never saved in local storage. If browser storage is unavailable, the session works in memory until refresh. Reload the public portfolio to see changes made in another tab. Uploaded image files are held in memory during processing; MongoDB stores records and Cloudinary stores the images.

Configure your static host to serve `index.html` for `/admin` and unknown application paths (SPA fallback). Both `/` and `/admin` use the same Vite build. The backend stores admin sessions in MongoDB so they survive server restarts and work across Vercel instances. The included `vercel.json` selects Vite, builds with `npm run build`, serves `dist`, and rewrites application paths to `index.html`, including direct visits and refreshes at `/admin` and `/admin/`.

For Vercel, set the frontend project's Root Directory to the directory containing this `package.json` and `vercel.json`: `.` for a frontend-only repository, or `frontend` for the full workspace. Commit and push `vercel.json` to the frontend repository and redeploy the **frontend** project. Deploying only the backend does not apply frontend routing changes. The configuration file belongs in the project root, outside `dist`. See [Vercel's Vite SPA routing documentation](https://vercel.com/docs/frameworks/frontend/vite#using-vite-to-make-spas).

This folder is ready to be the root of its own repository. It does not depend on files outside this folder.



