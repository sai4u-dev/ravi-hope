import { useEffect } from 'react';

// Observes all `.reveal` elements and adds `.visible` when in view.
// Includes a safety fallback: force-visible after 1.2s so content
// never stays invisible if observer fails or element is above fold.
export default function useReveal(deps = []) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.reveal:not(.visible)'));
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
      { threshold: 0.08, rootMargin: '0px 0px -5% 0px' }
    );
    els.forEach((el) => obs.observe(el));
    // Safety: never leave content hidden (e.g. above-fold race, display:none at observe time)
    const t = setTimeout(() => els.forEach((el) => el.classList.add('visible')), 1200);
    return () => { obs.disconnect(); clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
