import { useEffect, useRef, useState } from "react";
import { hideBroken } from "../utils/img.js";

export default function ImageCarousel({
  images = [],
  alt = "Ministry image",
  interval = 5000,
}) {
  const slides = images.filter(Boolean);
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState({});
  const touchX = useRef(null);

  const go = (n) => {
    if (!count) return;
    setIndex((n + count) % count);
  };

  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(timer);
  }, [count, interval]);

  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  if (!count) return null;

  const visibleThumbs = slides.map((src, i) => ({ src, i })).filter(({ src }) => !failed[src]);

  return (
    <div className="carousel-wrap" aria-roledescription="carousel" aria-label={alt}>
      <div className="carousel">
        <div
          className="carousel-track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((src, i) => (
            <div className="carousel-slide" key={i} aria-hidden={i !== index}>
              {!failed[src] && (
                <img
                  src={src}
                  onError={(e) => {
                    hideBroken(e);
                    setFailed((f) => ({ ...f, [src]: true }));
                  }}
                  alt={`${alt} ${i + 1}`}
                  loading={i === 0 ? "eager" : "lazy"}
                  onTouchStart={(e) => {
                    touchX.current = e.touches[0].clientX;
                  }}
                  onTouchEnd={(e) => {
                    if (touchX.current === null) return;
                    const diff = e.changedTouches[0].clientX - touchX.current;
                    if (Math.abs(diff) > 40) go(index + (diff < 0 ? 1 : -1));
                    touchX.current = null;
                  }}
                />
              )}
            </div>
          ))}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              className="carousel-btn prev"
              onClick={() => go(index - 1)}
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              type="button"
              className="carousel-btn next"
              onClick={() => go(index + 1)}
              aria-label="Next image"
            >
              ›
            </button>
            <div className="carousel-dots">
              {slides.map((_, i) => (
                <button
                  type="button"
                  key={i}
                  className={i === index ? "active" : ""}
                  onClick={() => go(i)}
                  aria-label={`Go to image ${i + 1}`}
                  aria-current={i === index}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {visibleThumbs.length > 0 && (
        <div className="carousel-thumbs">
          {visibleThumbs.map(({ src, i }) => (
            <button
              type="button"
              key={i}
              className={i === index ? "active" : ""}
              onClick={() => go(i)}
              aria-label={`Show image ${i + 1}`}
            >
              <img
                src={src}
                onError={(e) => {
                  hideBroken(e);
                  setFailed((f) => ({ ...f, [src]: true }));
                }}
                alt={`${alt} thumbnail ${i + 1}`}
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
