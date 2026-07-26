import { useEffect, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/* useLayoutEffect has no meaning during SSR and React warns about it there. */
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function MotionController({ routeKey }) {
  useIsomorphicLayoutEffect(() => {
    /* Registered inside the effect so the plugin never touches document while
       the server bundle is being imported. */
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    const listenerCleanups = [];

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const context = gsap.context(() => {
        if (document.querySelector('.hero-stage')) {
          gsap.timeline({ defaults: { ease: 'expo.out' } })
            .from('.hero-stage-main', { y: 90, rotate: 7, opacity: 0, duration: 1.05 }, 0.15)
            .from('.stage-hotel', { x: 100, y: -60, rotate: 14, opacity: 0, duration: 0.85 }, 0.42)
            .from('.stage-retail', { x: -80, y: 70, rotate: -15, opacity: 0, duration: 0.85 }, 0.52)
            .from('.hero-burst', { scale: 0, rotate: -45, opacity: 0, duration: 0.7, ease: 'back.out(1.8)' }, 0.68);
          gsap.to('.hero-stage-main', { yPercent: -10, rotate: -2, ease: 'none', scrollTrigger: { trigger: '.hero-shell', start: 'top top', end: 'bottom top', scrub: 1 } });
          gsap.to('.stage-hotel', { yPercent: 35, rotate: -8, ease: 'none', scrollTrigger: { trigger: '.hero-shell', start: 'top top', end: 'bottom top', scrub: 1.2 } });
          gsap.to('.stage-retail', { yPercent: -22, rotate: 8, ease: 'none', scrollTrigger: { trigger: '.hero-shell', start: 'top top', end: 'bottom top', scrub: 1.1 } });
        }

        gsap.utils.toArray('.step > div').forEach((copy, index) => {
          gsap.from(copy, { y: 24, opacity: 0, duration: 0.55, delay: (index % 2) * 0.05, ease: 'power3.out', scrollTrigger: { trigger: copy, start: 'top 88%', once: true } });
        });
        gsap.utils.toArray('.case-visual img').forEach(image => {
          gsap.fromTo(image, { yPercent: -5, scale: 1.12 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: image, start: 'top bottom', end: 'bottom top', scrub: 1 } });
        });
      });

      document.querySelectorAll('[data-magnetic]').forEach(element => {
        const xTo = gsap.quickTo(element, 'x', { duration: 0.35, ease: 'power3.out' });
        const yTo = gsap.quickTo(element, 'y', { duration: 0.35, ease: 'power3.out' });
        const move = event => {
          const rect = element.getBoundingClientRect();
          xTo((event.clientX - rect.left - rect.width / 2) * 0.18);
          yTo((event.clientY - rect.top - rect.height / 2) * 0.18);
        };
        const leave = () => { xTo(0); yTo(0); };
        element.addEventListener('mousemove', move);
        element.addEventListener('mouseleave', leave);
        listenerCleanups.push(() => { element.removeEventListener('mousemove', move); element.removeEventListener('mouseleave', leave); });
      });

      const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 800);
      listenerCleanups.push(() => window.clearTimeout(refresh));
      return () => context.revert();
    });

    return () => { listenerCleanups.forEach(cleanup => cleanup()); media.revert(); };
  }, [routeKey]);

  return null;
}
