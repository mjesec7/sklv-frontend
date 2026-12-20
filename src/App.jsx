import { useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { trackPageView } from './lib/analytics.js';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import Category from './pages/Category.jsx';
import Work from './pages/Work.jsx';
import WebServices from './pages/WebServices.jsx';
import Pricing from './pages/Pricing.jsx';
import Configurator from './pages/Configurator.jsx';
import ProjectBrief from './pages/ProjectBrief.jsx';
import NotFound from './pages/NotFound.jsx';
import MotionController from './components/MotionController.jsx';
import { LANGS, localizedPath } from './lib/routes.js';
import './styles/sklv-next.css';
import './styles/sklv-light.css';

/* Every page exists once per language: "/products", "/ru/products", "/uz/products".
   Declaring them explicitly keeps each locale a real, crawlable URL. */
const PAGES = [
  { path: '', element: <Home /> },
  { path: 'products', element: <Products /> },
  { path: 'products/:category', element: <Category /> },
  { path: 'work', element: <Work /> },
  { path: 'pricing', element: <Pricing /> },
  { path: 'configurator', element: <Configurator /> },
  { path: 'start', element: <ProjectBrief /> },
  { path: 'services/web', element: <WebServices /> }
];

export default function App() {
  const location = useLocation();

  const firstView = useRef(true);
  useEffect(() => {
    trackPageView(location.pathname, { initial: firstView.current });
    firstView.current = false;
  }, [location.pathname]);

  /* Scroll to top on route change; honour #hash section links. */
  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) { el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    }
    window.scrollTo({ top: 0 });
  }, [location.pathname, location.hash]);

  return (
    <>
      <MotionController routeKey={location.pathname} />
      <div className="scroll-progress" aria-hidden="true" />
      <Nav />
      <Routes>
        {LANGS.flatMap(lang => PAGES.map(page => (
          <Route
            key={`${lang}:${page.path}`}
            path={localizedPath(page.path, lang)}
            element={page.element}
          />
        )))}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  );
}
