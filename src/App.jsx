import { useEffect, useRef, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { trackPageView } from './lib/analytics.js';
import Nav from './components/Nav.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Products from './pages/Products.jsx';
import Work from './pages/Work.jsx';
import { fetchContent } from './lib/api.js';
import MotionController from './components/MotionController.jsx';

export default function App() {
  const [content, setContent] = useState({});
  const location = useLocation();

  useEffect(() => { fetchContent().then(setContent); }, []);

  const firstView = useRef(true);
  useEffect(() => {
    trackPageView(location.pathname, { initial: firstView.current });
    firstView.current = false;
  }, [location.pathname]);

  /* scroll to top on route change; honor #hash section links */
  useEffect(() => {
    if (location.hash) {
      const el = document.querySelector(location.hash);
      if (el) { el.scrollIntoView({ behavior: 'smooth' }); return; }
    }
    window.scrollTo({ top: 0 });
  }, [location.pathname, location.hash]);

  return (
    <>
      <MotionController routeKey={location.pathname} />
      <div className="scroll-progress" aria-hidden="true" />
      <Nav />
      <Routes>
        <Route path="/" element={<Home content={content} />} />
        <Route path="/products" element={<Products content={content} />} />
        <Route path="/work" element={<Work content={content} />} />
        <Route path="*" element={<Home content={content} />} />
      </Routes>
      <Footer content={content} />
    </>
  );
}
