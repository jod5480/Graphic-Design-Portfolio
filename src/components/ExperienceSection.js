'use client';

import { useRef, useEffect } from 'react';

// ── Experience data ───────────────────────────────────────────────────────────
const EXPERIENCES = [
  {
    id: 'exp-pixelmark',
    role: 'Graphic Designer',
    company: 'PixelMark Digital',
    type: 'Digital Marketing Agency',
    employment: 'Full-time',
    period: 'Feb 2026 – Jun 2026',
    duration: '5 mos',
    location: 'Kochi, Kerala, India',
    mode: 'On-site',
    // Ps monogram with PixelMark blue — no external image needed
    logoText: 'Px',
    logoBg: 'linear-gradient(135deg, #1a6fd4, #0d47a1)',
    logoBorder: '#1a6fd4',
    tags: ['Social Media', 'Brand Identity', 'Print'],
    current: true,
  },
  {
    id: 'exp-niram',
    role: 'Graphic Designer',
    company: 'Niram Graphics',
    type: 'Print & Signage Studio',
    employment: 'Full-time',
    period: 'Nov 2024 – Dec 2025',
    duration: '1 yr 2 mos',
    location: 'Thiruvananthapuram, Kerala, India',
    mode: 'On-site',
    logoText: 'Ni',
    logoBg: 'linear-gradient(135deg, #2d2d2d, #1a1a1a)',
    logoBorder: 'rgba(255,255,255,0.15)',
    tags: ['Signage', 'Vinyl', 'Flex Boards'],
    current: false,
  },
  {
    id: 'exp-freelance',
    role: 'Graphic Designer',
    company: 'Freelance',
    type: 'Independent',
    employment: 'Freelance',
    period: 'Oct 2023 – Nov 2024',
    duration: '1 yr 2 mos',
    location: 'Kerala, India',
    mode: 'Remote',
    logoText: '✦',
    logoBg: 'linear-gradient(135deg, rgba(168,85,247,0.3), rgba(147,51,234,0.15))',
    logoBorder: 'rgba(168,85,247,0.5)',
    tags: ['Posters', 'Thumbnails', 'Logos'],
    current: false,
  },
];

// ── Tiny animated terminal prefix ────────────────────────────────────────────
function TerminalLine({ children, dim = false }) {
  return (
    <span className={`exp-terminal-line${dim ? ' dim' : ''}`}>
      <span className="exp-prompt" aria-hidden="true">$</span>
      {children}
    </span>
  );
}

// ── Single experience card ────────────────────────────────────────────────────
function ExpCard({ exp, index }) {
  return (
    <div
      className="exp-card reveal"
      data-reveal="true"
      data-reveal-delay={index * 100}
      aria-label={`${exp.role} at ${exp.company}`}
    >
      {/* Left accent bar */}
      <div className="exp-card-bar" aria-hidden="true" />

      {/* Main content */}
      <div className="exp-body">
        {/* Role + current badge */}
        <div className="exp-role-row">
          <h3 className="exp-role">{exp.role}</h3>
          {exp.current && (
            <span className="exp-current-badge" aria-label="Current role">
              <span className="pulse-dot" aria-hidden="true" />
              Current
            </span>
          )}
        </div>

        {/* Company + type + employment */}
        <p className="exp-company">
          {exp.company}
          <span className="exp-sep" aria-hidden="true">·</span>
          <span className="exp-type">{exp.type}</span>
          <span className="exp-sep" aria-hidden="true">·</span>
          <span className="exp-employment">{exp.employment}</span>
        </p>

        {/* Terminal-style metadata lines */}
        <div className="exp-meta" aria-label={`${exp.period}, ${exp.duration}, ${exp.location}, ${exp.mode}`}>
          <TerminalLine>
            <span className="exp-meta-key">period</span>
            <span className="exp-meta-eq">=</span>
            <span className="exp-meta-val accent">&quot;{exp.period}&quot;</span>
            <span className="exp-meta-comment dim"> // {exp.duration}</span>
          </TerminalLine>
          <TerminalLine dim>
            <span className="exp-meta-key">location</span>
            <span className="exp-meta-eq">=</span>
            <span className="exp-meta-val">&quot;{exp.location}&quot;</span>
            <span className="exp-meta-comment dim"> // {exp.mode}</span>
          </TerminalLine>
        </div>

        {/* Tags */}
        <div className="exp-tags" role="list" aria-label="Skills used">
          {exp.tags.map((tag) => (
            <span key={tag} className="exp-tag" role="listitem">{tag}</span>
          ))}
        </div>
      </div>

      {/* Hover glow */}
      <div className="exp-card-glow" aria-hidden="true" />
    </div>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
export default function ExperienceSection() {
  const lineRef = useRef(null);

  // Animate the vertical timeline line drawing in on scroll
  useEffect(() => {
    const line = lineRef.current;
    if (!line) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          line.classList.add('exp-line-in');
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(line);
    return () => io.disconnect();
  }, []);

  return (
    <section id="experience" aria-label="Experience section">
      {/* Section header */}
      <div className="section-head reveal" data-reveal="true">
        <h2 className="h2">
          Work <span className="accent">Experience</span>
        </h2>
        <span className="mono micro dim">[ {String(EXPERIENCES.length).padStart(2, '0')} Roles ]</span>
      </div>

      {/* Timeline wrapper */}
      <div className="exp-timeline">
        {/* Animated vertical line */}
        <div className="exp-line-track" aria-hidden="true">
          <div ref={lineRef} className="exp-line" />
        </div>

        {/* Cards */}
        <div className="exp-cards">
          {EXPERIENCES.map((exp, i) => (
            <ExpCard key={exp.id} exp={exp} index={i} />
          ))}
        </div>
      </div>

      {/* Footer note — vibe code comment style */}
      <p className="exp-footer mono micro dim reveal" data-reveal="true">
        <span aria-hidden="true">{'// '}</span>
        3+ years crafting visuals · open to new opportunities
      </p>
    </section>
  );
}
