import { useEffect, useRef, useState } from 'react';
import { HOPEBRIDGE_DATA as data } from './data.js';

export default function PageHtml({ html }) {
  const ref = useRef(null);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const reveal = [...root.querySelectorAll('.reveal')];
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.isIntersecting && entry.target.classList.add('visible'));
    }, { threshold: 0.12 });
    reveal.forEach(el => revealObserver.observe(el));

    const counters = [...root.querySelectorAll('.counter')];
    let counterStarted = false;
    const animateCounters = () => {
      if (counterStarted) return;
      counterStarted = true;
      counters.forEach(el => {
        const target = Number(el.dataset.target || 0);
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const step = Math.max(1, Math.ceil(target / 70));
        const timer = setInterval(() => {
          current += step;
          if (current >= target) { current = target; clearInterval(timer); }
          el.textContent = current.toLocaleString() + suffix;
        }, 24);
      });
    };
    let counterObserver;
    if (counters[0]) {
      counterObserver = new IntersectionObserver((entries) => entries.forEach(e => { if (e.isIntersecting) animateCounters(); }));
      counterObserver.observe(counters[0]);
    }

    const galleryGrid = root.querySelector('#galleryGrid');
    const renderGallery = (filter = 'all') => {
      if (!galleryGrid || !data.gallery) return;
      const items = data.gallery.filter(g => filter === 'all' || g.category === filter);
      galleryGrid.innerHTML = items.map(g => `<figure class="gallery-item" data-category="${g.category}"><img src="${g.src}" alt="${g.alt}" loading="lazy"></figure>`).join('');
      galleryGrid.querySelectorAll('img').forEach(img => img.addEventListener('click', () => setLightbox({ src: img.src, alt: img.alt })));
    };
    renderGallery('all');
    const filterButtons = [...root.querySelectorAll('.filter-tabs button')];
    filterButtons.forEach(btn => btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderGallery(btn.dataset.filter || 'all');
    }));

    return () => {
      revealObserver.disconnect();
      counterObserver?.disconnect();
    };
  }, [html]);

  return <>
    <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />
    <div className={`lightbox ${lightbox ? 'open' : ''}`} onClick={(e) => e.target.classList.contains('lightbox') && setLightbox(null)}>
      <button className="icon-btn close-lightbox" aria-label="Close preview" onClick={() => setLightbox(null)}>✕</button>
      {lightbox && <img src={lightbox.src} alt={lightbox.alt} />}
    </div>
  </>;
}
