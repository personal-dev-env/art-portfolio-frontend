# Saman Srikantha — artist portfolio

Independent React + TypeScript + Vite application. Requires Node.js 22+.

```sh
npm install
cp .env.example .env
npm run dev
```

On PowerShell use `Copy-Item .env.example .env`. Open http://localhost:5173 and run the backend separately on port 4000.

`npm run build` checks TypeScript and builds to `dist/`. `npm run preview` previews that build locally. Set `VITE_API_URL` to your deployed backend URL **before building**. Deploy `dist/` to any static host. For a local preview, add `http://localhost:4173` to the backend's comma-separated `FRONTEND_ORIGIN` setting.

## Customization

Edit `src/App.tsx` for the teacher biography and page copy. `src/styles.css` provides base styles, `src/hero.css` styles the masthead and hero, and `src/sections.css` styles the story, classes, gallery, contact form, and footer. Class and gallery data come from the backend. The biography is draft copy and the artwork listings use illustrative Unsplash images; replace these with the teacher's confirmed biography, artwork and class details before publishing. Google Fonts and Unsplash images require an internet connection. The locally stored `public/images/studio-collage.png` is generated illustrative imagery, not a photograph of the actual teacher or students.

The gallery supports category filters and artwork previews in a native modal dialog. Use Escape, the close button, or the backdrop to dismiss a preview. Class inquiry links preselect the requested class, and the contact form saves inquiries through the API with error and success feedback. Classes and the gallery include loading, empty, and retry states. An inquiry is a request, not a confirmed booking.

This folder is ready to be the root of its own repository. It does not depend on files outside this folder.
