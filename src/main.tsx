import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { type Portfolio } from './App';
import AdminPage from './AdminPage';
import './styles.css';
import './hero.css';
import './sections.css';
const root = document.getElementById('root')!;
const isAdmin = /^\/admin(?:\/|$)/.test(window.location.pathname);
let initialPortfolio: Portfolio | null = null;
try {
  const snapshot = document.getElementById('portfolio-data')?.textContent;
  if (snapshot) initialPortfolio = JSON.parse(snapshot) as Portfolio;
} catch { /* The public API can still supply content if a snapshot is unavailable. */ }
const application = <React.StrictMode>{isAdmin ? <AdminPage /> : <App initialPortfolio={initialPortfolio}/>}</React.StrictMode>;
if (!isAdmin && root.hasChildNodes()) ReactDOM.hydrateRoot(root, application);
else ReactDOM.createRoot(root).render(application);

