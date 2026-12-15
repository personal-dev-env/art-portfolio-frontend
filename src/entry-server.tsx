import React from 'react';
import { renderToString } from 'react-dom/server';
import App, { type Portfolio } from './App';

export function render(initialPortfolio: Portfolio | null = null) {
  return renderToString(<React.StrictMode><App initialPortfolio={initialPortfolio}/></React.StrictMode>);
}
