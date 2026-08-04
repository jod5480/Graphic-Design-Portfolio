'use client';

import { useState, useEffect } from 'react';

export default function ContactSection() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const email = 'spadexspyro@gmail.com';
  const whatsapp = '7306594120';
  const whatsappLink = `https://wa.me/91${whatsapp}`;
  const gmailLink = 'https://mail.google.com/mail/?view=cm&fs=1&to=spadexspyro@gmail.com&subject=Hire%20Me%20Inquiry&body=Hello%20Syam';

  useEffect(() => {
    const handleOpenModal = () => setIsModalOpen(true);
    window.addEventListener('open-hire-modal', handleOpenModal);
    return () => window.removeEventListener('open-hire-modal', handleOpenModal);
  }, []);

  return (
    <>
      <section id="contact" className="contact">
        <div className="contact-card">
          <div className="contact-bg" aria-hidden="true">CONTACT</div>
          <div className="contact-inner">
            <h2 className="contact-title outfit reveal" data-reveal="true">Let&apos;s create<br /><em>something magic.</em></h2>
            <p>Available for freelance projects — social media, branding, print, signage. Drop a line and let&apos;s get started.</p>
            <div className="contact-cta">
              <button onClick={() => setIsModalOpen(true)} data-cursor="hover" className="btn-black">Hire Me ↗</button>
              <a href="https://www.instagram.com/ig.blak_verse" target="_blank" rel="noopener noreferrer" className="btn-outline">@ig.blak_verse</a>
            </div>
            <div className="contact-info mono">
              <span>{email}</span><span className="dim">·</span><span>+91 {whatsapp}</span>
            </div>
          </div>
        </div>
        <footer className="footer mono">
          <span>© 2026 Syam Manohar</span><span>Kerala / 8.5° N</span>
        </footer>
      </section>

      <ContactModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        gmailLink={gmailLink}
        whatsappLink={whatsappLink}
        email={email}
        whatsapp={whatsapp}
      />
    </>
  );
}

function ContactModal({ isOpen, onClose, gmailLink, whatsappLink, email, whatsapp }) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 10002,
        background: 'rgba(5, 5, 12, 0.75)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          position: 'relative',
          background: 'rgba(15, 14, 22, 0.92)',
          border: '1px solid rgba(168, 85, 247, 0.25)',
          borderRadius: '24px',
          padding: '2rem 1.75rem',
          maxWidth: '420px',
          width: '100%',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(168, 85, 247, 0.15)',
          backdropFilter: 'blur(30px)',
          WebkitBackdropFilter: 'blur(30px)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Neon Radial Background Glow matching site theme */}
        <div style={{
          position: 'absolute',
          top: '-40px',
          right: '-40px',
          width: '180px',
          height: '180px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(168, 85, 247, 0.22) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <div>
            <div style={{
              fontSize: '10px',
              fontFamily: 'JetBrains Mono, monospace',
              textTransform: 'uppercase',
              letterSpacing: '0.18em',
              color: 'var(--accent)',
              background: 'rgba(168, 85, 247, 0.12)',
              padding: '4px 10px',
              borderRadius: '999px',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              marginBottom: '8px',
            }}>
              <span>✦</span> HIRE ME
            </div>
            <h3 style={{
              margin: 0,
              fontFamily: 'Outfit, sans-serif',
              fontSize: '1.6rem',
              fontWeight: 800,
              color: '#fff',
              letterSpacing: '-0.02em',
              lineHeight: 1.1,
            }}>
              Let&apos;s <span className="accent">Connect</span>
            </h3>
          </div>

          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#fff',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.9rem',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(168, 85, 247, 0.3)';
              e.currentTarget.style.borderColor = 'rgba(192, 132, 252, 0.5)';
              e.currentTarget.style.transform = 'scale(1.08) rotate(90deg)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.transform = 'scale(1) rotate(0deg)';
            }}
          >
            ✕
          </button>
        </div>

        {/* Options */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          
          {/* EMAIL CARD */}
          <a
            href={gmailLink}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.05rem 1.25rem',
              borderRadius: '18px',
              textDecoration: 'none',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
              color: '#fff',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.background = 'rgba(168, 85, 247, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(168, 85, 247, 0.45)';
              e.currentTarget.style.boxShadow = '0 10px 25px rgba(168, 85, 247, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '14px',
                background: 'rgba(168, 85, 247, 0.16)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M22 6l-10 7L2 6" stroke="#c084fc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>Email</span>
                <span style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.6)', fontFamily: 'JetBrains Mono, monospace' }}>{email}</span>
              </div>
            </div>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent)', transition: 'transform 0.2s' }}>↗</span>
          </a>

          {/* WHATSAPP CARD */}
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.05rem 1.25rem',
              borderRadius: '18px',
              textDecoration: 'none',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.09)',
              color: '#fff',
              transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px)';
              e.currentTarget.style.background = 'rgba(37, 211, 102, 0.08)';
              e.currentTarget.style.borderColor = 'rgba(37, 211, 102, 0.45)';
              e.currentTarget.style.boxShadow = '0 10px 25px rgba(37, 211, 102, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <div style={{
                width: '42px',
                height: '42px',
                borderRadius: '14px',
                background: 'rgba(37, 211, 102, 0.16)',
                border: '1px solid rgba(37, 211, 102, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414-.074-.124-.272-.198-.57-.347m-5.421 7.419h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.99c-.002 5.45-4.437 9.887-9.885 9.887m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662a11.87 11.87 0 005.708 1.455h.005c6.554 0 11.89-5.335 11.893-11.893 0-3.177-1.238-6.164-3.481-8.407" fill="#25d366"/>
                </svg>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>WhatsApp</span>
                <span style={{ fontSize: '0.78rem', color: 'rgba(255, 255, 255, 0.6)', fontFamily: 'JetBrains Mono, monospace' }}>+91 {whatsapp}</span>
              </div>
            </div>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#25d366', transition: 'transform 0.2s' }}>↗</span>
          </a>

        </div>
      </div>
    </div>
  );
}
