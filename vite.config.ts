import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { getSiteUrl, renderSeoHead, replaceSeoHead } from './scripts/seo-config.mjs';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [react(), {
      name: 'artist-seo-head',
      transformIndexHtml: html => replaceSeoHead(html, renderSeoHead({ siteUrl: getSiteUrl(env.VITE_SITE_URL), verification: env.VITE_GOOGLE_SITE_VERIFICATION, preview: process.env.VERCEL_ENV === 'preview' }))
    }]
  };
});
