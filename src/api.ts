export const API = (
  import.meta.env.VITE_API_URL?.trim() || 'https://art-portfolio-backend-two.vercel.app'
).replace(/\/+$/, '');
