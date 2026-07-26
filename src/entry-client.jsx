import React from 'react';
import { hydrateRoot, createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import Root from './Root.jsx';
import './styles/global.css';

/* Data the server already fetched, serialized into the HTML. Reusing it means
   hydration renders the same markup instead of flashing an empty page. */
const siteData = window.__SKLV_DATA__ || undefined;
delete window.__SKLV_DATA__;

const container = document.getElementById('root');

const tree = (
  <React.StrictMode>
    <BrowserRouter>
      <Root siteData={siteData} />
    </BrowserRouter>
  </React.StrictMode>
);

/* Server-rendered markup is present in production; `vite dev` without the SSR
   middleware serves an empty root, which must be mounted rather than hydrated. */
if (container.hasChildNodes()) hydrateRoot(container, tree);
else createRoot(container).render(tree);
