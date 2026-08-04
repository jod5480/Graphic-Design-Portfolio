'use client';

import { useState, useEffect } from 'react';

const SESSION_KEY = 'bl4k_splash_seen';

export default function PhotoshopSplashScreen() {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Reading preferences...');
  const [isVisible, setIsVisible] = useState(false); // start hidden; show only when needed
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Skip the splash after the first visit within the same browser session.
    // This avoids the loading animation firing on every client-side navigation
    // while still showing it on a genuine first page load.
    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(SESSION_KEY)) {
      return; // already seen — stay hidden
    }

    // First visit — show the splash
    setIsVisible(true);
    document.body.style.overflow = 'hidden';

    const statusMilestones = [
      { threshold: 12, text: 'Reading preferences...' },
      { threshold: 28, text: 'Loading Photoshop & Illustrator core engines...' },
      { threshold: 45, text: 'Loading brush presets & color profiles...' },
      { threshold: 65, text: 'Compiling creative works & portfolio gallery...' },
      { threshold: 82, text: 'Initializing 3D depth & Lenis scroll engine...' },
      { threshold: 95, text: 'Finalizing layout rendering...' },
      { threshold: 100, text: 'Ready.' },
    ];

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsFadingOut(true);
            setTimeout(() => {
              setIsVisible(false);
              document.body.style.overflow = '';
              // Mark as seen so it won't play again this session
              try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (_) {}
            }, 550);
          }, 600);
          return 100;
        }

        const step = Math.floor(Math.random() * 3) + 1;
        const next = prev + step;
        const currentMilestone = statusMilestones.find((m) => next <= m.threshold);
        if (currentMilestone) {
          setStatusText(currentMilestone.text);
        }
        return Math.min(100, next);
      });
    }, 140);

    return () => {
      clearInterval(interval);
      document.body.style.overflow = '';
    };
  }, []);

  const handleSkip = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      setIsVisible(false);
      document.body.style.overflow = '';
      try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (_) {}
    }, 300);
  };

  if (!isVisible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'rgba(5, 4, 10, 0.92)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
        opacity: isFadingOut ? 0 : 1,
        transform: isFadingOut ? 'scale(1.03)' : 'scale(1)',
        transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1), transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        pointerEvents: isFadingOut ? 'none' : 'auto',
      }}
    >
      {/* SKIP BUTTON */}
      <button
        onClick={handleSkip}
        aria-label="Skip splash screen"
        style={{
          position: 'absolute',
          top: '24px',
          right: '24px',
          background: 'rgba(168, 85, 247, 0.15)',
          border: '1px solid rgba(168, 85, 247, 0.35)',
          color: '#fff',
          padding: '6px 16px',
          borderRadius: '999px',
          fontSize: '12px',
          fontWeight: 600,
          cursor: 'pointer',
          backdropFilter: 'blur(8px)',
          transition: 'all 0.2s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(168, 85, 247, 0.4)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(168, 85, 247, 0.15)')}
      >
        Skip ↗
      </button>

      {/* BLACK & PURPLE PHOTOSHOP SPLASH CARD */}
      <div
        style={{
          position: 'relative',
          background: '#0d0b14',
          border: '1px solid rgba(168, 85, 247, 0.3)',
          borderRadius: '24px',
          boxShadow: '0 35px 100px rgba(0, 0, 0, 0.95), 0 0 70px rgba(168, 85, 247, 0.28)',
          maxWidth: '850px',
          width: 'min(92vw, 850px)',
          display: 'grid',
          gridTemplateColumns: 'repeat(12, 1fr)',
          gap: '1.8rem',
          padding: '2.4rem',
          boxSizing: 'border-box',
          color: '#ffffff',
          fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
          overflow: 'hidden',
          alignItems: 'stretch',
        }}
      >
        {/* NEON PURPLE AMBIENT RADIAL GLOW */}
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '-50px',
            width: '240px',
            height: '240px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.28) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* LEFT COLUMN (BRANDING, COPYRIGHT, CREDITS, PROGRESS) */}
        <div style={{ gridColumn: 'span 6', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', zIndex: 1 }}>
          <div>
            {/* BRANDING HEADER */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1.8rem' }}>
              {/* PHOTOSHOP PS LOGO ICON (PURPLE EDITION) */}
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, #1f0a38, #0b0216)',
                  border: '2px solid #a855f7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#c084fc',
                  fontWeight: 900,
                  fontSize: '1.35rem',
                  fontFamily: 'Outfit, sans-serif',
                  boxShadow: '0 8px 25px rgba(168, 85, 247, 0.45)',
                  flexShrink: 0,
                }}
              >
                Ps
              </div>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <h1 style={{ margin: 0, fontSize: '1.55rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: '#ffffff', letterSpacing: '-0.02em', lineHeight: 1.1 }}>
                  Portfolio
                </h1>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#c084fc', letterSpacing: '0.05em', textTransform: 'uppercase', marginTop: '2px' }}>
                  Edition 2026
                </span>
              </div>
            </div>

            {/* COPYRIGHT & ARTWORK CREDITS */}
            <div style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.65)', lineHeight: 1.5, marginBottom: '1.2rem' }}>
              <p style={{ margin: 0, fontWeight: 500 }}>© 1990-2026 Adobe & Syam Manohar. All rights reserved.</p>
              <p style={{ margin: '4px 0 0', fontWeight: 600, color: '#ffffff' }}>
                Artwork by <span style={{ color: '#c084fc' }}>Syam Manohar</span> · Graphic Designer
              </p>
              <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'rgba(255, 255, 255, 0.45)' }}>
                Kerala, India — Digital Designs, Branding & Signage
              </p>
            </div>

            {/* STATUS & PROGRESS BAR */}
            <div style={{ margin: '1.4rem 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255, 255, 255, 0.9)' }}>{statusText}</span>
                <span style={{ fontSize: '11px', fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: '#a855f7' }}>{progress}%</span>
              </div>

              {/* PROGRESS BAR TRACK */}
              <div style={{ width: '100%', height: '5px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${progress}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #9333ea, #c084fc, #e879f9)',
                    borderRadius: '10px',
                    transition: 'width 0.15s ease-out',
                    boxShadow: '0 0 12px rgba(168, 85, 247, 0.8)',
                  }}
                />
              </div>
            </div>

            {/* CREDITS LIST ROLL (SKILLS & CONTRIBUTORS) */}
            <div
              style={{
                fontSize: '9.5px',
                color: 'rgba(255, 255, 255, 0.45)',
                lineHeight: 1.45,
                maxHeight: '80px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Adobe Photoshop, Adobe Illustrator, Blender 3D, Canva, Thomas Knoll, John Knoll, Mark Hamburg, Social Media Creatives, Poster Design, Logo Branding, Print Media, Flyers, Thumbnails, Signage Industry, Visual Storytelling, Kerala India Studio.
            </div>
          </div>

          {/* BOTTOM CREATIVE CLOUD / BL4K BRANDING */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '1.4rem', paddingTop: '0.8rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            {/* CREATIVE CLOUD ICON */}
            <div style={{ width: '22px', height: '22px', borderRadius: '6px', background: 'linear-gradient(135deg, #a855f7, #7e22ce)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '11px', fontWeight: 'bold' }}>
              ∞
            </div>
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#ffffff', fontFamily: 'Outfit, sans-serif' }}>
              Adobe Creative Cloud <span style={{ fontWeight: 400, color: 'rgba(255, 255, 255, 0.5)' }}>· BL4K Studio</span>
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN (ARTWORK DISPLAY CARD WITH BLACK & PURPLE ARTWORK) */}
        <div
          style={{
            gridColumn: 'span 6',
            position: 'relative',
            borderRadius: '20px',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #15072b, #090214)',
            border: '1px solid rgba(168, 85, 247, 0.25)',
            boxShadow: '0 15px 35px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            aspectRatio: '1 / 1',
            width: '100%',
          }}
        >
          {/* PURPLE NEON ARTWORK GLOW */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at 50% 40%, rgba(168, 85, 247, 0.45) 0%, rgba(147, 51, 234, 0.25) 50%, transparent 80%)',
              filter: 'blur(20px)',
            }}
          />

          {/* FEATURED ARTWORK */}
          <img
            src="/splash-artwork.png"
            alt="Anxiety Butterfly Creative - Syam Manohar Artwork"
            style={{
              position: 'relative',
              zIndex: 1,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              borderRadius: '20px',
            }}
          />

          {/* ARTWORK BADGE OVERLAY */}
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '12px',
              right: '12px',
              zIndex: 2,
              background: 'rgba(12, 10, 18, 0.75)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              borderRadius: '12px',
              padding: '6px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#fff',
            }}
          >
            <span style={{ fontSize: '10px', fontWeight: 700, fontFamily: 'Outfit, sans-serif', letterSpacing: '0.04em' }}>
              SYAM MANOHAR
            </span>
            <span style={{ fontSize: '9px', fontFamily: 'JetBrains Mono, monospace', color: '#c084fc' }}>
              PORTFOLIO 2026
            </span>
          </div>
        </div>
      </div>

      {/* RESPONSIVE STYLES */}
      <style jsx>{`
        @media (max-width: 680px) {
          div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
            max-height: 90vh;
            overflow-y: auto;
          }
          div[style*="gridColumn: 'span 6'"] {
            grid-column: span 12 !important;
          }
        }
      `}</style>
    </div>
  );
}
