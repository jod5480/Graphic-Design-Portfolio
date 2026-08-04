'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

export default function ClientScripts() {
  const pathname = usePathname();

  // ── Global Lenis smooth scroll ───────────────────────────────────────────
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
    });

    let rafId;
    function raf(time) {
      lenis.raf(time); // rAF already gives ms — no * 1000 needed
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    // Smooth anchor navigation & Hire Me modal trigger
    const handleAnchorClick = (e) => {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;

      if (anchor.classList.contains('nav-cta')) {
        e.preventDefault();
        window.dispatchEvent(new Event('open-hire-modal'));
        return;
      }

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const targetEl = document.querySelector(href);
      if (targetEl) {
        e.preventDefault();
        lenis.scrollTo(targetEl, { offset: -30, duration: 1.4 });
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('click', handleAnchorClick);
      lenis.destroy();
    };
  }, []);

  // ── Scroll-reveal IntersectionObserver (re-runs on route change) ─────────
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = parseInt(el.dataset.revealDelay || '0', 10);
            setTimeout(() => el.classList.add('reveal-in'), delay);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.15 },
    );

    // Small delay so React has finished mounting new-page elements
    const timer = setTimeout(() => {
      document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    }, 50);

    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [pathname]);

  // ── Custom cursor + Interactive Neon Grid canvas ─────────────────────────
  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const listeners = []; // { target, type, handler, options }
    let tickFrame, renderFrame;

    // Helper to register and track event listeners for clean teardown
    function on(target, type, handler, options) {
      target.addEventListener(type, handler, options);
      listeners.push({ target, type, handler, options });
    }

    // ── Custom cursor ──────────────────────────────────────────────────────
    if (isFinePointer) {
      const dot = document.getElementById('cursor-dot');
      const ring = document.getElementById('cursor-ring');
      const label = document.getElementById('cursor-label');

      if (dot && ring && label) {
        let mx = window.innerWidth / 2;
        let my = window.innerHeight / 2;
        let rx = mx;
        let ry = my;

        const handleMouseMove = (e) => {
          mx = e.clientX;
          my = e.clientY;
          dot.style.opacity = ring.style.opacity = '1';
          dot.style.transform = `translate3d(${mx}px,${my}px,0) translate(-50%,-50%)`;
        };
        on(window, 'mousemove', handleMouseMove, { passive: true });
        on(document, 'mouseleave', () => {
          dot.style.opacity = ring.style.opacity = '0';
        });

        // Ring lags behind the dot for a spring feel
        const tick = () => {
          rx += (mx - rx) * 0.18;
          ry += (my - ry) * 0.18;
          ring.style.transform = `translate3d(${rx}px,${ry}px,0) translate(-50%,-50%)`;
          tickFrame = requestAnimationFrame(tick);
        };
        tick();

        const handleMouseOver = (e) => {
          const t = e.target;
          const view = t.closest && t.closest('[data-cursor="view"]');
          const hover = t.closest && t.closest('a, button, [data-cursor="hover"]');
          document.body.classList.remove('cursor-hover', 'cursor-view');
          if (view) {
            document.body.classList.add('cursor-view');
            label.textContent = view.dataset.cursorLabel || 'View';
          } else if (hover) {
            document.body.classList.add('cursor-hover');
          }
        };
        on(window, 'mouseover', handleMouseOver, { passive: true });
      }
    }

    // ── Neon-grid canvas ───────────────────────────────────────────────────
    const canvas = document.getElementById('neon-grid-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const CELL_SIZE = 38;
    let w = 0, h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cols = 0, rows = 0;
    let intensities = new Float32Array(0);
    let holdTimers = new Uint8Array(0);

    // Mouse state — updated on every event but only read once per rAF frame
    const mouse = { x: -9999, y: -9999, active: false };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL_SIZE) + 1;
      rows = Math.ceil(h / CELL_SIZE) + 1;
      intensities = new Float32Array(cols * rows);
      holdTimers = new Uint8Array(cols * rows);
    }

    function updateMouseInfluence() {
      if (cols <= 0 || rows <= 0) return;
      const centerCol = Math.floor(mouse.x / CELL_SIZE);
      const centerRow = Math.floor(mouse.y / CELL_SIZE);
      const radius = 2;
      for (let dr = -radius; dr <= radius; dr++) {
        for (let dc = -radius; dc <= radius; dc++) {
          const rIdx = centerRow + dr;
          const cIdx = centerCol + dc;
          if (rIdx >= 0 && rIdx < rows && cIdx >= 0 && cIdx < cols) {
            const dist = Math.sqrt(dc * dc + dr * dr);
            if (dist <= radius) {
              const idx = rIdx * cols + cIdx;
              const power = Math.max(0, 1 - dist / (radius + 0.4));
              if (power > intensities[idx]) {
                intensities[idx] = power;
                holdTimers[idx] = Math.floor(18 * power);
              }
            }
          }
        }
      }
    }

    // Throttle: update mouse position on every event but only
    // recalculate grid influence once per animation frame.
    let mouseDirty = false;

    const handleMouseMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.active = true;
      mouseDirty = true;
    };
    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.touches[0].clientX - r.left;
        mouse.y = e.touches[0].clientY - r.top;
        mouse.active = true;
        mouseDirty = true;
      }
    };
    const handleMouseLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    on(window, 'mousemove', handleMouseMove, { passive: true });
    on(window, 'touchmove', handleTouchMove, { passive: true });
    on(window, 'mouseleave', handleMouseLeave, { passive: true });
    on(window, 'resize', resize, { passive: true });

    // ── Render loop (one rAF per frame — no duplicate rAF calls) ──────────
    function render() {
      // Process any pending mouse influence this frame
      if (mouseDirty) {
        updateMouseInfluence();
        mouseDirty = false;
      }

      ctx.clearRect(0, 0, w, h);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const val = intensities[idx];
          if (val <= 0.001) continue;

          // Memory mechanic: hold charge before fading
          if (holdTimers[idx] > 0) {
            holdTimers[idx]--;
          } else {
            intensities[idx] *= 0.91;
            if (intensities[idx] < 0.001) intensities[idx] = 0;
          }

          const x = c * CELL_SIZE;
          const y = r * CELL_SIZE;

          ctx.fillStyle = `rgba(168,85,247,${val * 0.25})`;
          ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);

          ctx.strokeStyle = `rgba(192,132,252,${val * 0.9})`;
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);

          if (val > 0.35) {
            const coreAlpha = (val - 0.35) / 0.65;
            ctx.fillStyle = `rgba(255,255,255,${coreAlpha * 0.9})`;
            ctx.fillRect(
              x + CELL_SIZE / 2 - 1.5,
              y + CELL_SIZE / 2 - 1.5,
              3,
              3,
            );
          }
        }
      }

      // Ambient glow around cursor
      if (mouse.active) {
        const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 140);
        g.addColorStop(0, 'rgba(168,85,247,0.2)');
        g.addColorStop(0.5, 'rgba(168,85,247,0.06)');
        g.addColorStop(1, 'rgba(168,85,247,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 140, 0, Math.PI * 2);
        ctx.fill();
      }

      renderFrame = requestAnimationFrame(render);
    }

    resize();
    renderFrame = requestAnimationFrame(render);

    return () => {
      if (tickFrame) cancelAnimationFrame(tickFrame);
      if (renderFrame) cancelAnimationFrame(renderFrame);
      listeners.forEach(({ target, type, handler, options }) =>
        target.removeEventListener(type, handler, options),
      );
    };
  }, []);

  return null;
}
