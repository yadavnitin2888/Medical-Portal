import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './css/Home.css';

const HERO_MODES = {
  telemetry: {
    id: 'telemetry',
    label: '01 · Telemetry',
    title: 'Clinical Care Hub',
    subtitle: 'Real-Time Doctor–Patient Sync',
    badge: 'Live Stream',
    metrics: [
      { tone: 'teal', label: 'Appointments', value: 'Confirmed', meta: 'Next: 10:30 AM' },
      { tone: 'blue', label: 'Heart Rate', value: '72 BPM', meta: 'Sinus · Normal' },
      { tone: 'amber', label: 'Blood Pressure', value: '120/80', meta: 'mmHg · Optimal' },
    ],
    chartTitle: 'Longitudinal Vitals & Follow-Up Index',
    chartDelta: '+18.4%',
    bars: ['42%', '64%', '52%', '84%', '70%', '94%', '82%'],
    feedAvatar: 'DR',
    feedTitle: 'Cardiology_Vitals_Panel.pdf',
    feedSub: 'Synced to patient & specialist · Just now',
    feedTag: 'Verified',
  },
  rx: {
    id: 'rx',
    label: '02 · Digital Rx',
    title: 'Precision Rx Engine',
    subtitle: 'Structured Dosage & Schedule',
    badge: 'Signed Rx',
    metrics: [
      { tone: 'teal', label: 'Amoxicillin', value: '500 mg', meta: '2x Daily · 7 Days' },
      { tone: 'blue', label: 'Atorvastatin', value: '20 mg', meta: '1x Nightly · 30d' },
      { tone: 'amber', label: 'Adherence', value: '98.2%', meta: 'Verified · Active' },
    ],
    chartTitle: 'Prescription Fulfillment & Adherence',
    chartDelta: '100% Digital',
    bars: ['76%', '82%', '88%', '91%', '95%', '98%', '100%'],
    feedAvatar: 'RX',
    feedTitle: 'Dr. Aarav Sharma · MD Cardiology',
    feedSub: 'Digitally signed & issued to patient portal',
    feedTag: 'Issued',
  },
  vault: {
    id: 'vault',
    label: '03 · Cloud Vault',
    title: 'Encrypted PDF Vault',
    subtitle: 'Cloudinary Role-Isolated Storage',
    badge: 'AES / JWT',
    metrics: [
      { tone: 'teal', label: 'Lab Panels', value: '14 Files', meta: 'SHA-256 Verified' },
      { tone: 'blue', label: 'Access Scope', value: 'Linked', meta: 'Care Team Only' },
      { tone: 'amber', label: 'Audit Trail', value: 'Immutable', meta: 'Zero-Trust Auth' },
    ],
    chartTitle: 'Encrypted Document Exchange Throughput',
    chartDelta: '0ms Leak',
    bars: ['58%', '72%', '68%', '89%', '78%', '92%', '96%'],
    feedAvatar: 'CL',
    feedTitle: 'Complete_Blood_Panel_2026.pdf',
    feedSub: 'Cloudinary encrypted · Role-verified access',
    feedTag: 'Encrypted',
  },
};

const WORKFLOW_STEPS = [
  {
    num: '01',
    code: 'IDENTITY & ACCESS',
    title: 'Register & Verify',
    desc: 'Doctors and patients onboard with strict password policies, bcrypt hashing, and role-isolated JWT sessions.',
    previewTitle: 'Role-Isolated Authentication',
    previewMeta: 'POST /doctor/login · POST /patient/login',
    highlights: [
      '8+ character mixed-case & symbol enforcement',
      'Helmet security headers & API rate limiting',
      'Admin clinician verification workflow',
    ],
  },
  {
    num: '02',
    code: 'CARE ORCHESTRATION',
    title: 'Connect Care Teams',
    desc: 'Doctors link patients to their active roster, confirm consultation slots, and record longitudinal vitals.',
    previewTitle: 'Unified Clinical Roster',
    previewMeta: 'Real-Time Appointment & Vitals Sync',
    highlights: [
      'Instant patient-doctor roster association',
      'One-click appointment confirmation & scheduling',
      'Blood pressure, glucose, heart rate & weight tracking',
    ],
  },
  {
    num: '03',
    code: 'CLINICAL DELIVERY',
    title: 'Deliver Rx & Reports',
    desc: 'Issue structured digital prescriptions and upload encrypted medical PDFs directly to the patient vault.',
    previewTitle: 'Encrypted Cloud Delivery',
    previewMeta: 'Cloudinary Vault · Structured Rx',
    highlights: [
      'Dosage, frequency & duration Rx builder',
      'Instant PDF availability in Patient Dashboard',
      'Printable & downloadable clinical summaries',
    ],
  },
];

const TESTIMONIALS = [
  {
    quote:
      'MedPortal replaced three disconnected tools in our cardiology practice. Issuing digital prescriptions and sharing lab PDFs now takes seconds.',
    name: 'Dr. Aarav Sharma, MD',
    role: 'Senior Cardiologist · Clinical Lead',
    metric: '42% faster follow-ups',
  },
  {
    quote:
      'Having my vitals history, active medications, and verified lab reports in one calm, readable workspace completely changed how I prepare for visits.',
    name: 'Ananya Deshmukh',
    role: 'Patient Portal Member',
    metric: '24/7 record access',
  },
  {
    quote:
      'The role isolation and admin verification audit logs give our governance team total confidence across every clinician and patient interaction.',
    name: 'Dr. Elena Vance, MHA',
    role: 'Director of Clinical Operations',
    metric: '100% audit visibility',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Who can access my medical reports and prescriptions?',
    a: 'Only you and the doctors explicitly linked to your care roster can view your shared PDF reports, vitals, and digital prescriptions. Every request is verified server-side.',
  },
  {
    q: 'How are accounts, passwords, and sessions secured?',
    a: 'Passwords require 8+ characters with mixed case, digits, and symbols, hashed with bcrypt. Sessions are protected by role-isolated JWT tokens, Helmet security headers, and rate limiting.',
  },
  {
    q: 'Can I explore the Doctor, Patient, and Admin portals right away?',
    a: 'Yes. Each login portal includes one-click Demo Credentials so you can test appointments, digital prescriptions, vitals tracking, PDF uploads, and admin audit logs immediately.',
  },
  {
    q: 'How do I return to the home page after signing in?',
    a: 'Once authenticated, your session stays focused inside your dedicated dashboard. Clicking Logout in the sidebar safely ends your session and returns you here.',
  },
];

const MARQUEE_ITEMS = [
  'CARDIOLOGY',
  'JWT ROLE ISOLATION',
  'INTERNAL MEDICINE',
  'CLOUDINARY ENCRYPTED VAULT',
  'DIGITAL PRESCRIPTIONS',
  'BCRYPT AUTHENTICATION',
  'LONGITUDINAL VITALS',
  'ADMIN AUDIT GOVERNANCE',
];

const Home = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [heroMode, setHeroMode] = useState('telemetry');
  const [activeStep, setActiveStep] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const currentHero = HERO_MODES[heroMode];
  const currentStep = WORKFLOW_STEPS[activeStep];

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      setScrollProgress(pct);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-page">
      {/* Floating Architectural Navigation */}
      <header className={`landing-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="nav-inner">
          <Link to="/" className="brand-logo" aria-label="MedPortal Home">
            <img src="/medportal-logo.png" alt="MedPortal" className="brand-logo-img" />
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#suite">Care Hub</a>
            <a href="#features">Capabilities</a>
            <a href="#workflow">How It Works</a>
            <a href="#specialties">Portals</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div className="nav-actions">
            <Link to="/doctor/login" className="btn btn-nav-ghost">
              Doctor Portal
            </Link>
            <Link to="/patient/login" className="btn btn-primary-teal">
              <span>Patient Portal</span>
              <span className="btn-arrow" aria-hidden="true">&rarr;</span>
            </Link>
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className={`hamburger-box ${menuOpen ? 'open' : ''}`}>
              <span />
              <span />
            </span>
          </button>
        </div>

        <div
          className="nav-progress-bar"
          style={{ width: `${scrollProgress}%` }}
          aria-hidden="true"
        />

        {menuOpen && (
          <div className="mobile-drawer">
            <a href="#suite" onClick={() => setMenuOpen(false)}>Care Hub</a>
            <a href="#features" onClick={() => setMenuOpen(false)}>Capabilities</a>
            <a href="#workflow" onClick={() => setMenuOpen(false)}>How It Works</a>
            <a href="#specialties" onClick={() => setMenuOpen(false)}>Portals</a>
            <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
            <div className="mobile-drawer-actions">
              <Link to="/doctor/login" className="btn btn-outline-teal" onClick={() => setMenuOpen(false)}>
                Doctor Portal
              </Link>
              <Link to="/patient/login" className="btn btn-primary-blue" onClick={() => setMenuOpen(false)}>
                Patient Portal
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Oversized Luxury Obsidian Hero Section */}
      <section className="hero-section">
        <div className="hero-editorial-bg" aria-hidden="true">
          <svg
            className="hero-ecg-backdrop"
            viewBox="0 0 1440 520"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0 290 H320 L355 290 L380 235 L408 355 L442 150 L476 385 L506 255 L532 290 H860 L895 290 L920 245 L948 345 L982 175 L1016 365 L1046 260 L1072 290 H1440"
              stroke="url(#ecgGrad)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="ecgGrad" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="rgba(20,184,166,0.04)" />
                <stop offset="35%" stopColor="rgba(94,234,212,0.45)" />
                <stop offset="70%" stopColor="rgba(56,189,248,0.4)" />
                <stop offset="100%" stopColor="rgba(20,184,166,0.04)" />
              </linearGradient>
            </defs>
          </svg>
          <div className="hero-editorial-scrim" />
        </div>
        <div className="hero-bg-grid" aria-hidden="true" />
        <div className="hero-aura hero-aura-1" aria-hidden="true" />
        <div className="hero-aura hero-aura-2" aria-hidden="true" />

        <div className="hero-inner">
          <div className="hero-content">
            <div className="hero-pill">
              <span className="pill-pulse" />
              <span>Connected Clinical Ecosystem · v2.4</span>
            </div>

            <h1 className="hero-title">
              Precision Care <br />
              <em className="hero-serif">Orchestrated</em> <br />
              <span className="hero-gradient-text">for Modern Medicine.</span>
            </h1>

            <p className="hero-description">
              A unified digital medical portal built for doctors, patients, and care teams—manage
              linked patient rosters, book appointments, issue digital prescriptions, track vitals,
              and share encrypted lab PDFs securely.
            </p>

            <div className="hero-cta-group">
              <Link to="/doctor/login" className="btn btn-hero-emerald btn-xl">
                <span>Enter Doctor Portal</span>
                <span className="btn-arrow" aria-hidden="true">&rarr;</span>
              </Link>
              <Link to="/patient/login" className="btn btn-hero-glass btn-xl">
                <span>Enter Patient Portal</span>
                <span className="btn-arrow" aria-hidden="true">&rarr;</span>
              </Link>
              <a href="#features" className="btn btn-hero-link">
                Explore Capabilities
              </a>
            </div>

            <div className="hero-trust-strip">
              <div className="trust-metric">
                <strong>24 / 7</strong>
                <span>Clinical Record Access</span>
              </div>
              <div className="trust-divider" aria-hidden="true" />
              <div className="trust-metric">
                <strong>JWT + bcrypt</strong>
                <span>Role-Isolated Security</span>
              </div>
              <div className="trust-divider" aria-hidden="true" />
              <div className="trust-metric">
                <strong>Cloud Vault</strong>
                <span>Encrypted PDF Storage</span>
              </div>
            </div>
          </div>

          {/* Interactive Layered Clinical Command-Center Stage */}
          <div className="hero-visual-stage">
            <div className="hero-mode-tabs" role="tablist" aria-label="Interactive workspace preview">
              {Object.values(HERO_MODES).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  role="tab"
                  aria-selected={heroMode === mode.id}
                  className={`hero-mode-tab ${heroMode === mode.id ? 'is-active' : ''}`}
                  onClick={() => setHeroMode(mode.id)}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            <div className="visual-dashboard-card" key={currentHero.id}>
              <div className="visual-card-top">
                <div className="visual-avatar-circle">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                </div>
                <div className="visual-header-text">
                  <div className="visual-title">{currentHero.title}</div>
                  <div className="visual-sub">{currentHero.subtitle}</div>
                </div>
                <span className="visual-live-pill">
                  <span className="live-dot" />
                  {currentHero.badge}
                </span>
              </div>

              <div className="visual-metrics-row">
                {currentHero.metrics.map((m) => (
                  <div key={m.label} className={`visual-metric-tile ${m.tone}`}>
                    <span>{m.label}</span>
                    <strong>{m.value}</strong>
                    <small>{m.meta}</small>
                  </div>
                ))}
              </div>

              <div className="visual-chart-card">
                <div className="visual-chart-head">
                  <span>{currentHero.chartTitle}</span>
                  <span className="chart-delta">{currentHero.chartDelta}</span>
                </div>
                <div className="visual-bars">
                  {currentHero.bars.map((h, i) => (
                    <span key={`${currentHero.id}-${i}`} style={{ height: h }} />
                  ))}
                </div>
              </div>

              <div className="visual-feed-row">
                <div className="feed-avatar">{currentHero.feedAvatar}</div>
                <div className="feed-meta">
                  <strong>{currentHero.feedTitle}</strong>
                  <span>{currentHero.feedSub}</span>
                </div>
                <span className="feed-tag">{currentHero.feedTag}</span>
              </div>
            </div>

            <div className="floating-badge top-right" aria-hidden="true">
              <span className="badge-dot green" />
              <div>
                <strong>Verified Medical PDFs</strong>
                <small>Cloudinary Encrypted</small>
              </div>
            </div>

            <div className="floating-badge bottom-left" aria-hidden="true">
              <span className="badge-dot blue" />
              <div>
                <strong>Instant Rx &amp; Vitals Sync</strong>
                <small>Zero-Latency Updates</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Marquee Ticker */}
      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="marquee-item">
              <span className="marquee-dot" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Doctor–Patient Care Hub Visual Showcase */}
      <section id="suite" className="suite-section">
        <div className="section-container suite-grid">
          <div className="suite-media-col reveal">
            <div className="medical-dossier-card">
              <div className="dossier-header">
                <div className="dossier-doc-info">
                  <div className="dossier-avatar">AS</div>
                  <div>
                    <strong>Dr. Aarav Sharma, MD</strong>
                    <span>Cardiology &amp; Internal Medicine</span>
                  </div>
                </div>
                <span className="dossier-status">Linked Care Team</span>
              </div>

              <div className="dossier-ecg-box">
                <div className="dossier-ecg-meta">
                  <span>Patient Telemetry · Neha Verma</span>
                  <span className="ecg-bpm">72 BPM · Sinus</span>
                </div>
                <svg viewBox="0 0 420 72" className="dossier-ecg-svg" fill="none">
                  <path
                    d="M0 40 H85 L100 40 L110 24 L120 56 L132 10 L144 62 L154 32 L164 40 H260 L275 40 L285 26 L295 52 L307 14 L319 58 L329 34 L339 40 H420"
                    stroke="#14b8a6"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <div className="dossier-rx-grid">
                <div className="dossier-subcard">
                  <span className="subcard-tag">ACTIVE PRESCRIPTION</span>
                  <strong>Amoxicillin 500 mg</strong>
                  <small>2x Daily · 7 Days · Digitally Signed</small>
                </div>
                <div className="dossier-subcard">
                  <span className="subcard-tag">LAB REPORT (PDF)</span>
                  <strong>Cardiology_Panel_2026.pdf</strong>
                  <small>Cloudinary Encrypted · Verified</small>
                </div>
              </div>

              <div className="dossier-footer-bar">
                <span>Next Consultation: Tomorrow, 10:30 AM</span>
                <span className="dossier-pill">Synced</span>
              </div>
            </div>

            <div className="suite-floating-stat">
              <strong>24 / 7</strong>
              <span>Medical Record Access</span>
            </div>
          </div>

          <div className="suite-copy-col reveal reveal-delay-1">
            <span className="section-eyebrow">Doctor–Patient Care Hub</span>
            <h2 className="section-title">
              Where <em className="serif-accent">Doctors</em> &amp; Patients Stay Connected
            </h2>
            <p className="suite-lead">
              Traditional medical records are scattered across paper files and disconnected tools.
              MedPortal brings doctor–patient rosters, appointment scheduling, digital
              prescriptions, vitals history, and Cloudinary-hosted lab PDFs into one unified portal.
            </p>

            <div className="suite-stat-list">
              <div className="suite-stat-row">
                <span className="stat-index">01</span>
                <div>
                  <strong>Role-Isolated Medical Access</strong>
                  <p>Dedicated portals for Doctors, Patients, and Admins protected by JWT authentication.</p>
                </div>
              </div>
              <div className="suite-stat-row">
                <span className="stat-index">02</span>
                <div>
                  <strong>Instant Interactive Medical Demo</strong>
                  <p>Test booking appointments, writing prescriptions, logging vitals, and uploading PDFs in one click.</p>
                </div>
              </div>
            </div>

            <div className="suite-actions">
              <Link to="/doctor/signup" className="btn btn-primary-teal btn-lg">
                Register as Doctor &rarr;
              </Link>
              <Link to="/patient/signup" className="btn btn-outline-ink btn-lg">
                Register as Patient
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Bento Grid — Capabilities */}
      <section id="features" className="features-section">
        <div className="section-container">
          <div className="section-header-split reveal">
            <div>
              <span className="section-eyebrow">Platform Capabilities</span>
              <h2 className="section-title">
                Everything Needed for <em className="serif-accent">Connected</em> Care
              </h2>
            </div>
            <p className="section-lead">
              Engineered for clinics, specialists, and patients to collaborate with clinical
              clarity, speed, and cryptographic security.
            </p>
          </div>

          <div className="bento-grid">
            {/* Featured Card 1 (Span 7) */}
            <article className="bento-card bento-span-7 bento-featured-teal reveal">
              <div className="bento-card-head">
                <div className="bento-icon teal">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
                <span className="bento-tag">Scheduling</span>
              </div>
              <h3>Appointment &amp; Roster Orchestration</h3>
              <p>
                Patients request consultations online while doctors confirm, reschedule, or
                complete visits from a single unified clinical timeline.
              </p>
              <div className="bento-mini-ui">
                <div className="mini-row">
                  <span className="mini-dot teal" />
                  <span>Cardiology Follow-Up · 10:30 AM</span>
                  <span className="mini-pill confirmed">Confirmed</span>
                </div>
                <div className="mini-row">
                  <span className="mini-dot amber" />
                  <span>Annual Wellness Review · 02:15 PM</span>
                  <span className="mini-pill pending">Pending</span>
                </div>
              </div>
            </article>

            {/* Card 2 (Span 5) */}
            <article className="bento-card bento-span-5 reveal reveal-delay-1">
              <div className="bento-card-head">
                <div className="bento-icon blue">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                </div>
                <span className="bento-tag">Rx Engine</span>
              </div>
              <h3>Digital Prescriptions</h3>
              <p>
                Issue structured prescriptions with exact dosage, frequency, and duration that
                patients can inspect or print anytime.
              </p>
              <div className="bento-rx-chips">
                <span>Amoxicillin 500mg</span>
                <span>2x Daily · 7 Days</span>
              </div>
            </article>

            {/* Card 3 (Span 5) */}
            <article className="bento-card bento-span-5 reveal">
              <div className="bento-card-head">
                <div className="bento-icon amber">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <span className="bento-tag">Telemetry</span>
              </div>
              <h3>Vitals &amp; Health Tracking</h3>
              <p>
                Record blood pressure, blood sugar, heart rate, and weight trends across patient
                visits with clear longitudinal visibility.
              </p>
              <div className="bento-vitals-strip">
                <div><strong>120/80</strong><span>BP mmHg</span></div>
                <div><strong>72</strong><span>BPM</span></div>
                <div><strong>96</strong><span>mg/dL</span></div>
              </div>
            </article>

            {/* Featured Card 4 (Span 7) */}
            <article className="bento-card bento-span-7 bento-featured-blue reveal reveal-delay-1">
              <div className="bento-card-head">
                <div className="bento-icon teal">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <span className="bento-tag">Cloud Vault</span>
              </div>
              <h3>Encrypted Medical PDF Reports</h3>
              <p>
                Doctors securely upload lab panels, imaging summaries, and clinical PDFs to
                Cloudinary and share them exclusively with linked patients.
              </p>
              <div className="bento-mini-ui">
                <div className="mini-row">
                  <span className="mini-pdf-badge">PDF</span>
                  <span>Complete_Blood_Panel_2026.pdf</span>
                  <span className="mini-pill verified">Encrypted</span>
                </div>
              </div>
            </article>

            {/* Card 5 (Span 6) */}
            <article className="bento-card bento-span-6 reveal">
              <div className="bento-card-head">
                <div className="bento-icon blue">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <span className="bento-tag">Care Network</span>
              </div>
              <h3>Care Team Association</h3>
              <p>
                Link patients directly to their attending specialists so medical histories,
                appointments, and reports stay synchronized.
              </p>
            </article>

            {/* Card 6 (Span 6) */}
            <article className="bento-card bento-span-6 reveal reveal-delay-1">
              <div className="bento-card-head">
                <div className="bento-icon slate">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <span className="bento-tag">Compliance</span>
              </div>
              <h3>Governance &amp; Audit Logs</h3>
              <p>
                Role-isolated JWT sessions, Helmet security headers, rate limiting, and dedicated
                admin doctor verification workflows.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Dark Obsidian Interactive Architecture Showcase */}
      <section id="workflow" className="workflow-section">
        <div className="workflow-glow" aria-hidden="true" />
        <div className="section-container">
          <div className="section-header-dark reveal">
            <span className="section-eyebrow dark">Clinical Architecture</span>
            <h2>
              Three Steps to <em className="serif-accent">Seamless</em> Care
            </h2>
            <p>
              Select a stage below to inspect how MedPortal secures identity, connects care teams,
              and delivers clinical records.
            </p>
          </div>

          <div className="workflow-interactive-layout reveal">
            <div className="workflow-selector-list" role="tablist" aria-label="Clinical workflow stages">
              {WORKFLOW_STEPS.map((step, idx) => (
                <button
                  key={step.num}
                  type="button"
                  role="tab"
                  aria-selected={activeStep === idx}
                  className={`workflow-step-btn ${activeStep === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveStep(idx)}
                >
                  <div className="step-btn-top">
                    <span className="step-num">{step.num}</span>
                    <span className="step-code">{step.code}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </button>
              ))}
            </div>

            <div className="workflow-preview-panel" key={currentStep.num}>
              <div className="preview-panel-head">
                <span className="preview-badge">STAGE {currentStep.num}</span>
                <span className="preview-route">{currentStep.previewMeta}</span>
              </div>
              <h4>{currentStep.previewTitle}</h4>
              <p className="preview-summary">{currentStep.desc}</p>
              <ul className="preview-highlights">
                {currentStep.highlights.map((item) => (
                  <li key={item}>
                    <span className="highlight-check" aria-hidden="true">&#10003;</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="preview-panel-footer">
                <Link to="/doctor/login" className="btn btn-hero-emerald">
                  Try Doctor Workflow &rarr;
                </Link>
                <Link to="/patient/login" className="btn btn-hero-glass">
                  Try Patient Workflow
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Role Portals */}
      <section id="specialties" className="portals-section">
        <div className="section-container">
          <div className="section-header-split reveal">
            <div>
              <span className="section-eyebrow">Dedicated Portals</span>
              <h2 className="section-title">
                Tailored Workspaces for <em className="serif-accent">Every</em> Role
              </h2>
            </div>
            <p className="section-lead">
              Select your portal to sign in with your account or launch an instant interactive demo.
            </p>
          </div>

          <div className="portals-grid">
            <div className="portal-card doctor-portal reveal">
              <div className="portal-card-top">
                <div className="portal-head-row">
                  <span className="role-tag doctor">For Clinicians</span>
                  <span className="portal-badge-id">MD · DO · NP</span>
                </div>
                <h3>Doctor Clinical Portal</h3>
                <p>
                  Manage linked patients, confirm appointments, write digital prescriptions, record
                  vitals, and upload medical PDFs.
                </p>
                <ul className="portal-checklist">
                  <li>Patient roster linking &amp; search</li>
                  <li>Digital prescription builder</li>
                  <li>Cloudinary PDF report uploads</li>
                </ul>
              </div>
              <div className="portal-secondary-links">
                <Link to="/doctor/login" className="btn btn-primary-teal btn-lg">
                  Doctor Sign In &rarr;
                </Link>
                <Link to="/doctor/signup" className="btn btn-outline-teal btn-lg">
                  Create Doctor Account
                </Link>
              </div>
            </div>

            <div className="portal-card patient-portal reveal reveal-delay-1">
              <div className="portal-card-top">
                <div className="portal-head-row">
                  <span className="role-tag patient">For Patients</span>
                  <span className="portal-badge-id">24/7 ACCESS</span>
                </div>
                <h3>Patient Health Portal</h3>
                <p>
                  View your linked doctors, book appointments, access digital prescriptions, monitor
                  vitals, and download reports.
                </p>
                <ul className="portal-checklist">
                  <li>One-click consultation booking</li>
                  <li>Full prescription &amp; dosage history</li>
                  <li>Encrypted lab report downloads</li>
                </ul>
              </div>
              <div className="portal-secondary-links">
                <Link to="/patient/login" className="btn btn-primary-blue btn-lg">
                  Patient Sign In &rarr;
                </Link>
                <Link to="/patient/signup" className="btn btn-outline-blue btn-lg">
                  Create Patient Account
                </Link>
              </div>
            </div>
          </div>

          <div className="admin-strip reveal">
            <div>
              <strong>Platform Governance &amp; Verification</strong>
              <span>Are you a system administrator? Manage doctor verifications and audit logs.</span>
            </div>
            <Link to="/admin/login" className="btn btn-outline-ink">
              Open Admin Portal &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Clinician & Patient Voices */}
      <section className="voices-section">
        <div className="section-container">
          <div className="section-header-split reveal">
            <div>
              <span className="section-eyebrow">Clinical Trust</span>
              <h2 className="section-title">
                Trusted by <em className="serif-accent">Modern</em> Care Teams
              </h2>
            </div>
            <p className="section-lead">
              Built in collaboration with physicians and healthcare operators who demand precision.
            </p>
          </div>

          <div className="voices-grid">
            {TESTIMONIALS.map((item, idx) => (
              <blockquote key={item.name} className={`voice-card reveal reveal-delay-${idx}`}>
                <div className="voice-metric-pill">{item.metric}</div>
                <p className="voice-quote">&ldquo;{item.quote}&rdquo;</p>
                <footer className="voice-author">
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Accordion FAQ */}
      <section id="faq" className="faq-section">
        <div className="section-container faq-layout">
          <div className="faq-intro reveal">
            <span className="section-eyebrow">Security &amp; Access FAQ</span>
            <h2 className="section-title">
              Clarity on <em className="serif-accent">Security</em> &amp; Access
            </h2>
            <p className="faq-intro-copy">
              Everything you need to know about how MedPortal protects clinical data and connects
              care teams.
            </p>
            <div className="faq-cta-card">
              <strong>Try the Live Demo</strong>
              <p>Experience the full Doctor or Patient dashboard in one click—no setup required.</p>
              <div className="faq-cta-links">
                <Link to="/doctor/login" className="btn btn-primary-teal">Doctor Demo</Link>
                <Link to="/patient/login" className="btn btn-outline-blue">Patient Demo</Link>
              </div>
            </div>
          </div>

          <div className="faq-accordion reveal reveal-delay-1">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`faq-acc-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-acc-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="faq-acc-icon" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  <div className="faq-acc-panel">
                    <div className="faq-acc-panel-inner">
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Architectural Footer */}
      <footer id="contact" className="landing-footer">
        <div className="section-container footer-cta-banner reveal">
          <div>
            <span className="footer-cta-eyebrow">Ready for Precision Care?</span>
            <h2>Launch your clinical workspace in seconds.</h2>
          </div>
          <div className="footer-cta-actions">
            <Link to="/doctor/login" className="btn btn-hero-emerald btn-lg">
              Doctor Portal &rarr;
            </Link>
            <Link to="/patient/login" className="btn btn-hero-glass btn-lg">
              Patient Portal
            </Link>
          </div>
        </div>

        <div className="section-container footer-inner">
          <div className="footer-brand-col">
            <div className="brand-logo footer-brand">
              <img src="/medportal-logo.png" alt="MedPortal" className="brand-logo-img on-dark" />
            </div>
            <p className="footer-copy">
              Connected Healthcare Platform &mdash; engineered for precision clinical coordination
              with React, Vite, Express, PostgreSQL, and Cloudinary.
            </p>
            <div className="footer-status">
              <span className="status-dot" />
              <span>All Clinical Services Operational</span>
            </div>
          </div>

          <div className="footer-nav-cols">
            <div className="footer-col">
              <h4>Portals</h4>
              <Link to="/doctor/login">Doctor Sign In</Link>
              <Link to="/patient/login">Patient Sign In</Link>
              <Link to="/admin/login">Admin Portal</Link>
            </div>
            <div className="footer-col">
              <h4>Registration</h4>
              <Link to="/doctor/signup">Doctor Signup</Link>
              <Link to="/patient/signup">Patient Signup</Link>
            </div>
            <div className="footer-col">
              <h4>Platform</h4>
              <a href="#suite">Clinical Suite</a>
              <a href="#features">Capabilities</a>
              <a href="#workflow">Architecture</a>
              <a href="#faq">Security FAQ</a>
            </div>
          </div>
        </div>

        <div className="section-container footer-bottom">
          <span>&copy; {new Date().getFullYear()} MedPortal Healthcare Systems.</span>
          <span>Role-Isolated JWT &bull; Encrypted Cloud Vault</span>
        </div>
      </footer>
    </div>
  );
};

export default Home;
