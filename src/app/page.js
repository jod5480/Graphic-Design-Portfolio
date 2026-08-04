import Image from 'next/image';
import Link from 'next/link';
import { getPortfolioData } from '@/lib/portfolio';
import PortfolioShowcase from '@/components/PortfolioShowcase';
import ContactSection from '@/components/ContactSection';
import ExperienceSection from '@/components/ExperienceSection';

export default function Home() {
  const { categories, subcategories, works } = getPortfolioData();

  // Flat list: subcategories + any top-level categories that have no subcategories
  const displayCategories = [
    ...subcategories,
    ...categories.filter(
      (cat) => !subcategories.some((sub) => sub.category_id === cat.id),
    ),
  ].sort((a, b) => a.order - b.order);

  return (
    <>
      {/* ── Navigation ───────────────────────────────────────────────────── */}
      <nav className="nav" role="navigation" aria-label="Main navigation">
        <Link href="#top" className="brand" aria-label="BL4K — back to top">
          BL<span className="accent">4K</span>
        </Link>

        <div className="nav-pills" role="list">
          <Link href="#about" role="listitem">About</Link>
          <Link href="#experience" role="listitem">Experience</Link>
          <Link href="#work"  role="listitem">Work</Link>
          <Link href="#contact" role="listitem">Contact</Link>
        </div>

        <Link href="#contact" data-cursor="hover" className="btn-accent nav-cta" aria-label="Hire me — open contact">
          Hire Me ↗
        </Link>
      </nav>

      <main className="container" id="top">
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="hero" aria-label="Hero section">
          <div className="hero-glow" aria-hidden="true" />
          <div className="hero-bgtext" aria-hidden="true">Portfolio</div>

          <div className="hero-grid">
            {/* Left — copy */}
            <div className="hero-left reveal" data-reveal="true">
              <div className="badge" aria-label="Status: available for work">
                <span className="pulse-dot" aria-hidden="true" />
                Graphic Designer · Kerala, India
              </div>

              <h1 className="hero-title">
                SYAM<br />
                <span className="grad-text">MANOHAR</span>
              </h1>

              <p className="hero-sub">
                Crafting visual stories that blend professional precision with
                playful creativity. 1+ year creating digital designs for social
                media and the signage industry — because design is another
                language I speak.
              </p>
            </div>

            {/* Right — profile photo */}
            <div
              className="hero-right reveal"
              data-reveal="true"
              data-reveal-delay="200"
            >
              <div className="hero-profile" aria-label="Profile photo of Syam Manohar">
                <div className="hero-profile-glow" aria-hidden="true" />
                <div className="hero-profile-glass" aria-hidden="true" />

                {/* B&W base — visible by default, fades on hover via CSS */}
                <Image
                  src="/profile-bw.png"
                  alt="Syam Manohar — graphic designer, black and white portrait"
                  width={680}
                  height={680}
                  priority
                  className="hero-profile-img hero-profile-bw"
                  style={{ objectFit: 'contain' }}
                />

                {/* Colour version — revealed on hover via CSS opacity */}
                <Image
                  src="/profile-color.png"
                  alt="Syam Manohar — graphic designer, colour portrait"
                  width={680}
                  height={680}
                  loading="lazy"
                  className="hero-profile-img hero-profile-color"
                  style={{ objectFit: 'contain' }}
                />

                <div className="hero-profile-badge" aria-live="polite">
                  <span className="pulse-dot" aria-hidden="true" />
                  <span>Available for work</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="stats-row reveal" data-reveal="true" data-reveal-delay="300" role="list" aria-label="Quick stats">
            {[
              { value: '1+',  label: 'Years'      },
              { value: '40+', label: 'Projects'   },
              { value: '06',  label: 'Categories' },
              { value: '04',  label: 'Software'   },
            ].map(({ value, label }) => (
              <div key={label} className="stat" role="listitem">
                <div className="stat-v">{value}</div>
                <div className="stat-l">{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Ticker ───────────────────────────────────────────────────── */}
        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {/* Two identical sets for seamless loop */}
            {[0, 1].map((set) => (
              <span key={set} className="ticker-set">
                <span className="ticker-word">Posters</span>
                <span className="ticker-rule" />
                <span className="ticker-word ticker-italic">Logos</span>
                <span className="ticker-rule" />
                <span className="ticker-word ticker-accent">Social Media</span>
                <span className="ticker-rule" />
                <span className="ticker-word ticker-italic">Thumbnails</span>
                <span className="ticker-rule" />
                <span className="ticker-word">Print Media</span>
                <span className="ticker-rule" />
                <span className="ticker-word">Flyers</span>
                <span className="ticker-rule" />
              </span>
            ))}
          </div>
        </div>

        {/* ── About ────────────────────────────────────────────────────── */}
        <section id="about" className="two-col" aria-label="About section">
          <div className="reveal" data-reveal="true">
            <h2 className="h2">About <span className="accent">Me</span></h2>
            <p className="muted">
              I&apos;m Syam Manohar, a graphic designer based in Kerala, India.
              I don&apos;t design just for the money — it&apos;s another language
              I speak. My aim is to work hand-in-hand with clients to produce
              visually sound designs that{' '}
              <em className="white">speak to the soul</em>.
            </p>
            <p className="muted">
              Scroll on for selected work, or jump to the live gallery to see
              what I&apos;ve been shipping lately.
            </p>
            <div className="chips" role="list" aria-label="Specialisations">
              {['Brand Identity','Print & Digital','Posters','Illustrations','Thumbnails'].map((chip) => (
                <span key={chip} role="listitem">{chip}</span>
              ))}
            </div>
          </div>

          <div
            className="skills-card reveal"
            data-reveal="true"
            data-reveal-delay="200"
            aria-label="Software skills"
          >
            <div className="row">
              <h3 className="h3">Software &amp; Tools</h3>
              <span className="mono micro">Skill / 04</span>
            </div>

            <div className="skills">
              {[
                { name: 'Adobe Photoshop',   pct: '100%', stars: '★★★★★',   dim: ''    },
                { name: 'Adobe Illustrator', pct: '80%',  stars: '★★★★',    dim: '½★'  },
                { name: 'Blender',           pct: '60%',  stars: '★★★',     dim: '★★'  },
                { name: 'Canva',             pct: '60%',  stars: '★★★',     dim: '★★'  },
              ].map(({ name, pct, stars, dim }) => (
                <div key={name} className="skill">
                  <div className="row">
                    <span>{name}</span>
                    <span className="mono">
                      <span className="accent">{stars}</span>
                      {dim && <span className="dim">{dim}</span>}
                    </span>
                  </div>
                  <div className="bar">
                    <div style={{ width: pct }} aria-label={`${pct} proficiency`} />
                  </div>
                </div>
              ))}
            </div>

            <div className="sw-grid" aria-label="Software icons" role="list">
              {['Ps','Ai','Bl','Cv'].map((sw) => (
                <div key={sw} className="sw" role="listitem" aria-label={sw}>{sw}</div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Experience ───────────────────────────────────────────────── */}
        <ExperienceSection />

        {/* ── Work Gallery ─────────────────────────────────────────────── */}
        <section id="work" aria-label="Work gallery">
          <div className="section-head reveal" data-reveal="true">
            <h2 className="h2">Work <span className="accent">Gallery</span></h2>
            <span className="mono micro dim" aria-label={`${displayCategories.length} categories`}>
              [{' '}
              {String(displayCategories.length).padStart(2, '0')}{' '}
              Categories ]
            </span>
          </div>

          <PortfolioShowcase
            displayCategories={displayCategories}
            allWorks={works}
          />
        </section>

        {/* ── Contact ──────────────────────────────────────────────────── */}
        <ContactSection />
      </main>
    </>
  );
}
