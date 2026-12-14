import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './css/Home.css';

const Home = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="landing-page">
      {/* Top Navigation */}
      <header className="landing-nav">
        <div className="nav-inner">
          <Link to="/" className="brand-logo" aria-label="MedPortal Home">
            <img src="/medportal-logo.png" alt="MedPortal" className="brand-logo-img" />
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#features">Features</a>
            <a href="#workflow">How It Works</a>
            <a href="#specialties">Specialties</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div className="nav-actions">
            <Link to="/doctor/login" className="btn btn-outline-teal">
              Doctor Portal
            </Link>
            <Link to="/patient/login" className="btn btn-primary-blue">
              Patient Portal
            </Link>
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>

        {menuOpen && (
          <div className="mobile-drawer">
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#workflow" onClick={() => setMenuOpen(false)}>How It Works</a>
            <a href="#specialties" onClick={() => setMenuOpen(false)}>Specialties</a>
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

      {/* Hero Section with Effective Clinical Visual */}
      <section className="hero-section">
        <div className="hero-inner">
          <div className="hero-content">
            <span className="hero-pill">Digital Healthcare Ecosystem</span>
            <h1 className="hero-title">
              Smarter Care Coordination for <span>Doctors</span> &amp; <span>Patients</span>
            </h1>
            <p className="hero-description">
              A unified clinical platform to manage patient rosters, book consultations, issue
              digital prescriptions, monitor vitals, and share encrypted medical PDFs effortlessly.
            </p>

            <div className="hero-cta-group">
              <Link to="/doctor/login" className="btn btn-primary-teal btn-lg">
                Sign In as Doctor
              </Link>
              <Link to="/patient/login" className="btn btn-primary-blue btn-lg">
                Sign In as Patient
              </Link>
            </div>

            <div className="hero-trust-strip">
              <div className="trust-metric">
                <strong>24/7</strong>
                <span>Digital Record Access</span>
              </div>
              <div className="trust-metric">
                <strong>Role-Isolated</strong>
                <span>JWT &amp; bcrypt Security</span>
              </div>
              <div className="trust-metric">
                <strong>Cloud Vault</strong>
                <span>Encrypted PDF Storage</span>
              </div>
            </div>
          </div>

          {/* Visual Platform Mockup */}
          <div className="hero-visual-stage" aria-hidden="true">
            <div className="visual-glow" />
            <div className="visual-dashboard-card">
              <div className="visual-card-top">
                <div className="visual-avatar-circle">
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                  </svg>
                </div>
                <div>
                  <div className="visual-title">Clinical Care Hub</div>
                  <div className="visual-sub">Real-Time Doctor–Patient Sync</div>
                </div>
                <span className="visual-live-pill">● Active</span>
              </div>

              <div className="visual-metrics-row">
                <div className="visual-metric-tile teal">
                  <span>Appointments</span>
                  <strong>Confirmed</strong>
                </div>
                <div className="visual-metric-tile blue">
                  <span>Digital Rx</span>
                  <strong>Issued</strong>
                </div>
                <div className="visual-metric-tile amber">
                  <span>Vitals</span>
                  <strong>120/80 BP</strong>
                </div>
              </div>

              <div className="visual-chart-card">
                <div className="visual-chart-head">
                  <span>Patient Health &amp; Follow-Up Activity</span>
                  <span>+18% This Week</span>
                </div>
                <div className="visual-bars">
                  <span style={{ height: '42%' }} />
                  <span style={{ height: '68%' }} />
                  <span style={{ height: '55%' }} />
                  <span style={{ height: '84%' }} />
                  <span style={{ height: '72%' }} />
                  <span style={{ height: '94%' }} />
                  <span style={{ height: '78%' }} />
                </div>
              </div>
            </div>

            <div className="floating-badge top-right">
              <span className="badge-dot green" />
              <span>Verified Medical PDFs</span>
            </div>
            <div className="floating-badge bottom-left">
              <span className="badge-dot blue" />
              <span>Instant Rx &amp; Vitals Sync</span>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities / Features Section */}
      <section id="features" className="features-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-eyebrow">Platform Capabilities</span>
            <h2>Everything Needed for Connected Care</h2>
            <p>
              Designed for clinics, specialists, and patients to collaborate with clarity and
              security.
            </p>
          </div>

          <div className="features-grid">
            <article className="feature-card">
              <div className="feature-icon teal">AP</div>
              <h3>Appointment Scheduling</h3>
              <p>
                Patients request consultations online while doctors accept, complete, or manage
                schedules from one view.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon blue">Rx</div>
              <h3>Digital Prescriptions</h3>
              <p>
                Issue structured prescriptions with dosage, frequency, and duration that patients can
                view or print anytime.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon amber">HR</div>
              <h3>Vitals &amp; Health Tracking</h3>
              <p>
                Record blood pressure, blood sugar, heart rate, and weight trends across patient
                visits.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon teal">PDF</div>
              <h3>Cloud Medical Reports</h3>
              <p>
                Securely upload lab reports and medical PDFs to Cloudinary and share them with
                linked patients.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon blue">LINK</div>
              <h3>Care Team Association</h3>
              <p>
                Link patients to their care specialists so medical histories and reports stay
                synchronized.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-icon slate">SEC</div>
              <h3>Governance &amp; Audit Logs</h3>
              <p>
                Role-isolated JWT sessions, Helmet security headers, rate limiting, and admin doctor
                verification.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* How It Works Workflow */}
      <section id="workflow" className="workflow-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-eyebrow">How It Works</span>
            <h2>Simple 3-Step Clinical Workflow</h2>
          </div>

          <div className="workflow-grid">
            <div className="workflow-step">
              <span className="step-num">01</span>
              <h3>Register &amp; Sign In</h3>
              <p>
                Doctors and patients create verified accounts with strong password protection and
                role-based access.
              </p>
            </div>
            <div className="workflow-step">
              <span className="step-num">02</span>
              <h3>Connect Care Teams</h3>
              <p>
                Doctors link patients to their roster, review vitals, and schedule upcoming
                consultations.
              </p>
            </div>
            <div className="workflow-step">
              <span className="step-num">03</span>
              <h3>Share Rx &amp; Reports</h3>
              <p>
                Issue digital prescriptions and upload PDF reports that patients access instantly in
                their dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Specialties & Role Portals */}
      <section id="specialties" className="portals-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-eyebrow">Dedicated Portals</span>
            <h2>Tailored Experiences for Every Role</h2>
            <p>Choose your portal to sign in or register a new account.</p>
          </div>

          <div className="portals-grid">
            <div className="portal-card">
              <div className="portal-card-top">
                <span className="role-tag doctor">For Doctors</span>
                <h3>Doctor Clinical Portal</h3>
                <p>
                  Manage linked patients, confirm appointments, write digital prescriptions, record
                  vitals, and upload medical PDFs.
                </p>
              </div>
              <div className="portal-secondary-links">
                <Link to="/doctor/login" className="btn btn-primary-teal">
                  Doctor Sign In
                </Link>
                <Link to="/doctor/signup" className="btn btn-outline-teal">
                  Create Doctor Account
                </Link>
              </div>
            </div>

            <div className="portal-card">
              <div className="portal-card-top">
                <span className="role-tag patient">For Patients</span>
                <h3>Patient Health Portal</h3>
                <p>
                  View your linked doctors, book appointments, access digital prescriptions, monitor
                  vitals, and download reports.
                </p>
              </div>
              <div className="portal-secondary-links">
                <Link to="/patient/login" className="btn btn-primary-blue">
                  Patient Sign In
                </Link>
                <Link to="/patient/signup" className="btn btn-outline-blue">
                  Create Patient Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="faq-section">
        <div className="section-container">
          <div className="section-header">
            <span className="section-eyebrow">FAQ</span>
            <h2>Frequently Asked Questions</h2>
          </div>

          <div className="faq-grid">
            <div className="faq-item">
              <h4>Who can access my medical reports?</h4>
              <p>
                Only you and the doctors explicitly linked to your care roster can view your shared
                PDF reports and prescriptions.
              </p>
            </div>
            <div className="faq-item">
              <h4>How are accounts and sessions secured?</h4>
              <p>
                Passwords require 8+ characters with mixed case, digits, and symbols, hashed with
                bcrypt and protected by JWT role checks.
              </p>
            </div>
            <div className="faq-item">
              <h4>How do I return to the home page?</h4>
              <p>
                Once signed in, your session stays focused inside your dashboard. Clicking Logout
                safely ends your session and returns you here.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="landing-footer">
        <div className="footer-inner">
          <div>
            <div className="brand-logo footer-brand">
              <img src="/medportal-logo.png" alt="MedPortal" className="brand-logo-img on-dark" />
            </div>
            <p className="footer-copy">
              Connected Healthcare Platform &bull; React, Vite, Express, PostgreSQL &amp; Cloudinary.
            </p>
          </div>
          <div className="footer-links">
            <Link to="/doctor/login">Doctor Login</Link>
            <Link to="/patient/login">Patient Login</Link>
            <Link to="/admin/login">Admin Portal</Link>
            <Link to="/doctor/signup">Doctor Signup</Link>
            <Link to="/patient/signup">Patient Signup</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
