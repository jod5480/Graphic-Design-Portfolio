'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import Lenis from 'lenis';

// ─────────────────────────────────────────────────────────────────────────────
// Static style objects — defined outside the component so they're never
// re-created on render.
// ─────────────────────────────────────────────────────────────────────────────
const S = {
  header: {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 10000,
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '1rem 1.5rem',
    backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
    background: 'rgba(5,5,10,0.7)',
    borderBottom: '1px solid rgba(255,255,255,0.08)',
  },
  backdrop: {
    position: 'fixed', inset: 0, zIndex: 9998,
    background: 'rgba(3,3,6,0.88)',
    backdropFilter: 'blur(32px)', WebkitBackdropFilter: 'blur(32px)',
  },
  gridContainer: {
    position: 'fixed', inset: 0, zIndex: 9999,
    overflowY: 'auto', WebkitOverflowScrolling: 'touch',
    padding: '5.5rem 1.5rem 2rem', boxSizing: 'border-box',
  },
  gridInner: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '1.25rem', maxWidth: '1150px', margin: '0 auto',
  },
  gridCard: {
    borderRadius: '16px', overflow: 'hidden',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    transition: 'transform 0.3s cubic-bezier(0.16,1,0.3,1), box-shadow 0.3s, border-color 0.3s',
    cursor: 'pointer', position: 'relative', display: 'flex', flexDirection: 'column',
  },
  reelsScroller: {
    position: 'fixed', inset: 0, zIndex: 9999,
    overflowY: 'scroll', overflowX: 'hidden',
    WebkitOverflowScrolling: 'touch',
    height: '100dvh', width: '100%',
    boxSizing: 'border-box',
  },
  reelSection: {
    height: '100dvh', width: '100%',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    padding: '4.5rem 1.5rem 1.5rem', boxSizing: 'border-box',
    position: 'relative',
  },
  cardWrapper: {
    position: 'relative',
    display: 'inline-flex', justifyContent: 'center', alignItems: 'center',
    // will-change on transform+opacity only — avoids promoting blur to its own layer
    willChange: 'transform, opacity',
    transformOrigin: '50% 50%',
  },
  img: {
    width: '100%', height: '100%', objectFit: 'contain',
    borderRadius: '20px', display: 'block',
    boxShadow: '0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.08)',
    background: 'rgba(0,0,0,0.35)',
    // Prevent the img itself from absorbing pointer events inside the wrapper
    pointerEvents: 'none',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Easing helpers
// ─────────────────────────────────────────────────────────────────────────────
const easeOutExpo  = (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

// ─────────────────────────────────────────────────────────────────────────────
// OverlayContent
// ─────────────────────────────────────────────────────────────────────────────
function OverlayContent({ works, subcatName, onClose }) {
  const scrollerRef      = useRef(null);
  const gridContainerRef = useRef(null);
  const lenisRef         = useRef(null);
  const gridLenisRef     = useRef(null);
  const jumpToWorkIdRef  = useRef(null);

  // Keep activeIndex in both state (drives React renders) and a ref
  // (read inside rAF loop without stale closures and without re-render every frame)
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  const [viewMode, setViewMode] = useState('grid');

  const isAdCreatives   = Boolean(subcatName?.toLowerCase().includes('ad creative'));
  const canvasAspectRatio  = isAdCreatives ? '1080 / 1080' : '1080 / 1440';
  const cardWrapperWidth   = isAdCreatives ? 'min(88vw, 72dvh)' : 'min(88vw, calc(72dvh * (1080/1440)))';
  const cardWrapperHeight  = isAdCreatives ? 'min(88vw, 72dvh)' : '72dvh';

  const gridCardStyle   = { ...S.gridCard,    aspectRatio: canvasAspectRatio };
  const cardWrapperStyle = { ...S.cardWrapper, width: cardWrapperWidth, height: cardWrapperHeight, aspectRatio: canvasAspectRatio };
  const imgStyle        = { ...S.img,         aspectRatio: canvasAspectRatio };

  // ── Lock body scroll while overlay is open ───────────────────────────────
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  // ── Grid view: Lenis smooth scroll ───────────────────────────────────────
  useEffect(() => {
    if (viewMode !== 'grid') return;
    const container = gridContainerRef.current;
    if (!container) return;

    const lenis = new Lenis({
      wrapper: container,
      content: container.firstElementChild,
      duration: 1.05,
      easing: easeOutExpo,
      smoothTouch: true,
      touchMultiplier: 1.4,
      wheelMultiplier: 1.0,
    });
    gridLenisRef.current = lenis;

    let rafId;
    const tick = (time) => { lenis.raf(time); rafId = requestAnimationFrame(tick); };
    rafId = requestAnimationFrame(tick);

    const onResize = () => lenis.resize();
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      lenis.destroy();
      gridLenisRef.current = null;
    };
  }, [viewMode]);

  // ── Jump from Grid → Reels at the clicked image ──────────────────────────
  useEffect(() => {
    if (viewMode !== 'reels') return;
    const workId = jumpToWorkIdRef.current;
    if (!workId) return;
    const index = works.findIndex((w) => w.id === workId);
    if (index < 0) return;

    requestAnimationFrame(() => {
      const scroller = scrollerRef.current;
      if (!scroller) return;
      const target = index * scroller.clientHeight;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { immediate: true });
      } else {
        scroller.scrollTop = target;
      }
      activeIndexRef.current = index;
      setActiveIndex(index);
      jumpToWorkIdRef.current = null;
    });
  }, [viewMode, works]);

  // ── Reels: premium smooth scroll + animation ─────────────────────────────
  //
  // Design decisions that eliminate lag:
  //  1. No GSAP in the hot path — direct style.transform writes are faster
  //     because they skip GSAP's plugin dispatch overhead per frame.
  //  2. Card elements are cached in a ref-array after mount, not queried
  //     each frame (no querySelectorAll in the scroll handler).
  //  3. activeIndex is stored in a ref alongside state — the ref is read
  //     inside rAF without causing re-renders; state is only set when the
  //     integer index actually changes.
  //  4. Lenis RAF loop runs independently of scroll events — the scroll
  //     event only updates transform values, it never triggers React renders.
  //  5. Snap uses a 150 ms idle timer; snap duration scales with distance
  //     so short overshoots snap fast, long jumps snap smooth.
  // ─────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (viewMode !== 'reels') return;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    // Cache card DOM elements once after mount
    const cardEls = Array.from(scroller.querySelectorAll('.gallery-card-wrapper'));
    const total   = cardEls.length;
    if (total === 0) return;

    const lenis = new Lenis({
      wrapper: scroller,
      content: scroller.firstElementChild,
      duration: 1.1,
      easing: easeOutExpo,
      smoothTouch: true,
      touchMultiplier: 1.6,
      wheelMultiplier: 0.9,
      // Prevent Lenis from intercepting horizontal touch moves
      gestureOrientation: 'vertical',
    });
    lenisRef.current = lenis;

    // ── Per-frame animation — runs directly from scroll event ───────────
    const animate = (scrollY) => {
      const vh = scroller.clientHeight;
      if (vh === 0) return;

      let newIdx = Math.round(scrollY / vh);
      newIdx = Math.max(0, Math.min(total - 1, newIdx));

      // Only call setState when the integer changes — avoids re-render every frame
      if (newIdx !== activeIndexRef.current) {
        activeIndexRef.current = newIdx;
        setActiveIndex(newIdx);
      }

      for (let i = 0; i < total; i++) {
        const el = cardEls[i];
        if (!el) continue;

        // progress: 0 = centred, ±1 = one full viewport away
        const raw      = (scrollY - i * vh) / vh;
        const progress = Math.max(-1.1, Math.min(1.1, raw));
        const abs      = Math.abs(progress);

        // ── Transform values ─────────────────────────────────────────
        // Scale: active = 1, leaving/entering = 0.88 at ±1 progress
        const scale   = 1 - abs * 0.12;

        // Y parallax: card drifts opposite to scroll direction
        // 14% of viewport — visible but not distracting
        const ty      = -progress * vh * 0.14;

        // Subtle X drift — cards entering from right side feel natural
        const tx      = progress * 18; // px, small

        // Opacity: 1 at centre, 0.12 at edges
        const opacity = Math.max(0.12, 1 - abs * 0.88);

        // ── Write directly to style.transform ────────────────────────
        // Single string assignment = single composite-layer update, no layout
        el.style.transform  = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.opacity    = opacity.toFixed(4);

        // Active card glow — only update when near centre to avoid paint cost
        if (abs < 0.08) {
          el.style.boxShadow = '0 0 60px rgba(168,85,247,0.35), 0 30px 80px rgba(0,0,0,0.7)';
        } else if (abs < 0.5) {
          // Interpolate glow strength
          const g = ((0.5 - abs) / 0.5) * 0.35;
          el.style.boxShadow = `0 0 60px rgba(168,85,247,${g.toFixed(3)}), 0 30px 80px rgba(0,0,0,0.65)`;
        } else {
          el.style.boxShadow = '0 20px 60px rgba(0,0,0,0.6)';
        }
      }
    };

    // ── Snap logic ───────────────────────────────────────────────────────
    let snapTimer = null;
    const snap = () => {
      const vh      = scroller.clientHeight;
      const current = lenis.scroll;
      const idx     = Math.max(0, Math.min(total - 1, Math.round(current / vh)));
      const target  = idx * vh;
      const dist    = Math.abs(current - target);
      if (dist < 2) return;
      // Snap duration: proportional to distance, clamped 0.35–0.8 s
      const dur = Math.max(0.35, Math.min(0.8, dist / vh * 0.9));
      lenis.scrollTo(target, { duration: dur, easing: easeOutCubic });
    };

    lenis.on('scroll', ({ scroll }) => {
      animate(scroll);
      clearTimeout(snapTimer);
      snapTimer = setTimeout(snap, 150);
    });

    // ── RAF loop — drives Lenis' internal spring engine ─────────────────
    let rafId;
    const tick = (time) => { lenis.raf(time); rafId = requestAnimationFrame(tick); };
    rafId = requestAnimationFrame(tick);

    // Run once immediately so the first frame renders correctly
    animate(lenis.scroll);

    const onResize = () => {
      lenis.resize();
      animate(lenis.scroll);
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(snapTimer);
      window.removeEventListener('resize', onResize);
      // Clean up inline styles so switching back to grid is clean
      cardEls.forEach((el) => {
        if (!el) return;
        el.style.transform  = '';
        el.style.opacity    = '';
        el.style.boxShadow  = '';
      });
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [works, viewMode]);

  // ── Keyboard navigation ──────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (viewMode !== 'reels' || !lenisRef.current || !scrollerRef.current) return;
      const vh = scrollerRef.current.clientHeight;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        const next = Math.min(works.length - 1, activeIndexRef.current + 1);
        lenisRef.current.scrollTo(next * vh, { duration: 0.6, easing: easeOutCubic });
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        const prev = Math.max(0, activeIndexRef.current - 1);
        lenisRef.current.scrollTo(prev * vh, { duration: 0.6, easing: easeOutCubic });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, viewMode, works.length]);

  const handleGridImageClick = (workId) => {
    jumpToWorkIdRef.current = workId;
    setViewMode('reels');
  };

  const scrollToSlide = useCallback((index) => {
    if (!lenisRef.current || !scrollerRef.current) return;
    const vh = scrollerRef.current.clientHeight;
    lenisRef.current.scrollTo(index * vh, { duration: 0.65, easing: easeOutCubic });
  }, []);

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      {/* HEADER */}
      <div style={S.header}>
        <button
          onClick={onClose}
          aria-label="Go back to portfolio"
          style={{
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.14)',
            color: '#fff', padding: '8px 18px', borderRadius: '999px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '8px',
            fontSize: '0.82rem', fontWeight: '600', letterSpacing: '0.02em',
            backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
            transition: 'background 0.2s, border-color 0.2s, transform 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(168,85,247,0.25)'; e.currentTarget.style.borderColor = 'rgba(192,132,252,0.5)'; e.currentTarget.style.transform = 'translateX(-3px)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.14)'; e.currentTarget.style.transform = 'translateX(0)'; }}
        >
          <span style={{ fontSize: '1.05rem', lineHeight: 1 }}>←</span>
          <span>Back</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <span style={{ color: '#fff', fontWeight: '700', fontSize: '0.95rem', fontFamily: 'var(--font-outfit,Outfit,sans-serif)', letterSpacing: '-0.01em' }}>
            {subcatName}
          </span>
          {viewMode === 'reels' && (
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-jetbrains,JetBrains Mono,monospace)', color: 'rgba(192,132,252,0.95)', background: 'rgba(168,85,247,0.16)', padding: '3px 10px', borderRadius: '12px', border: '1px solid rgba(168,85,247,0.35)', fontWeight: '600' }}>
              {String(activeIndex + 1).padStart(2, '0')} / {String(works.length).padStart(2, '0')}
            </span>
          )}
        </div>

        {/* VIEW MODE SWITCHER */}
        <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.45)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '999px', padding: '4px', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.08)' }}>
          {['grid', 'reels'].map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              aria-label={`View ${mode} layout`}
              aria-pressed={viewMode === mode}
              style={{
                background: viewMode === mode ? 'linear-gradient(135deg,rgba(168,85,247,0.85),rgba(147,51,234,0.95))' : 'transparent',
                border: 'none', color: viewMode === mode ? '#fff' : 'rgba(255,255,255,0.65)',
                padding: '6px 14px', borderRadius: '999px', fontSize: '0.78rem',
                fontWeight: viewMode === mode ? '700' : '500', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px',
                boxShadow: viewMode === mode ? '0 4px 14px rgba(168,85,247,0.45)' : 'none',
                transition: 'all 0.22s cubic-bezier(0.16,1,0.3,1)',
              }}
            >
              <span>{mode === 'grid' ? '⊞' : '▶'}</span>
              <span style={{ textTransform: 'capitalize' }}>{mode}</span>
            </button>
          ))}
        </div>
      </div>

      {/* BACKDROP */}
      <div style={S.backdrop} onClick={onClose} />

      {/* ── GRID VIEW ────────────────────────────────────────────────────── */}
      {viewMode === 'grid' && (
        <div ref={gridContainerRef} className="gallery-overlay-grid-container" style={S.gridContainer} onClick={onClose}>
          <div onClick={(e) => e.stopPropagation()} style={S.gridInner}>
            {works.map((work, wi) => (
              <div
                key={work.id}
                style={gridCardStyle}
                onClick={(e) => { e.stopPropagation(); handleGridImageClick(work.id); }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.boxShadow = '0 16px 40px rgba(168,85,247,0.3)'; e.currentTarget.style.borderColor = 'rgba(168,85,247,0.5)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.borderColor = ''; }}
              >
                <img
                  src={work.image_path}
                  alt={work.title ? `${subcatName} — ${work.title}` : `${subcatName} ${wi + 1}`}
                  loading="lazy" decoding="async"
                  style={{ width: '100%', height: '100%', aspectRatio: canvasAspectRatio, objectFit: 'cover', display: 'block', pointerEvents: 'none' }}
                />
                {work.title && (
                  <div style={{ padding: '0.6rem 0.8rem', fontSize: '12px', color: 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-inter,Inter,sans-serif)' }}>
                    {work.title}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── REELS VIEW ───────────────────────────────────────────────────── */}
      {viewMode === 'reels' && (
        <>
          <div ref={scrollerRef} className="gallery-overlay-scroller" style={S.reelsScroller} onClick={onClose}>
            <div style={{ width: '100%' }}>
              {works.map((work, idx) => (
                <section key={work.id} className="gallery-reel-section" style={S.reelSection}>
                  <div
                    className="gallery-card-wrapper"
                    onClick={(e) => e.stopPropagation()}
                    style={cardWrapperStyle}
                  >
                    <img
                      src={work.image_path}
                      alt={work.title ? `${subcatName} — ${work.title}` : `${subcatName} ${idx + 1} of ${works.length}`}
                      loading={Math.abs(idx - activeIndex) <= 1 ? 'eager' : 'lazy'}
                      decoding="async"
                      fetchPriority={idx === activeIndex ? 'high' : 'low'}
                      style={imgStyle}
                    />
                  </div>
                </section>
              ))}
            </div>
          </div>

          {/* SIDE NAV */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ position: 'fixed', right: '20px', top: '50%', transform: 'translateY(-50%)', zIndex: 10000, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 7px', borderRadius: '28px', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', boxShadow: '0 8px 32px rgba(0,0,0,0.5)' }}
          >
            <button onClick={() => scrollToSlide(Math.max(0, activeIndex - 1))} disabled={activeIndex === 0} aria-label="Previous" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', color: activeIndex === 0 ? 'rgba(255,255,255,0.2)' : '#fff', width: '30px', height: '30px', borderRadius: '50%', cursor: activeIndex === 0 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', transition: 'background 0.2s' }} onMouseEnter={(e) => { if (activeIndex > 0) e.currentTarget.style.background = 'rgba(168,85,247,0.4)'; }} onMouseLeave={(e) => { if (activeIndex > 0) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}>▲</button>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', margin: '3px 0', maxHeight: '40vh', overflowY: 'auto' }}>
              {works.map((_, i) => (
                <button key={i} onClick={() => scrollToSlide(i)} aria-label={`Slide ${i + 1}`} style={{ width: i === activeIndex ? '7px' : '5px', height: i === activeIndex ? '16px' : '5px', borderRadius: '8px', background: i === activeIndex ? '#a855f7' : 'rgba(255,255,255,0.22)', border: 'none', padding: 0, cursor: 'pointer', transition: 'all 0.28s cubic-bezier(0.16,1,0.3,1)', flexShrink: 0 }} />
              ))}
            </div>

            <button onClick={() => scrollToSlide(Math.min(works.length - 1, activeIndex + 1))} disabled={activeIndex === works.length - 1} aria-label="Next" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)', color: activeIndex === works.length - 1 ? 'rgba(255,255,255,0.2)' : '#fff', width: '30px', height: '30px', borderRadius: '50%', cursor: activeIndex === works.length - 1 ? 'default' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', transition: 'background 0.2s' }} onMouseEnter={(e) => { if (activeIndex < works.length - 1) e.currentTarget.style.background = 'rgba(168,85,247,0.4)'; }} onMouseLeave={(e) => { if (activeIndex < works.length - 1) e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}>▼</button>
          </div>
        </>
      )}
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function GalleryOverlay({ works, subcatName, onClose }) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <OverlayContent works={works} subcatName={subcatName} onClose={onClose} />,
    document.body,
  );
}
