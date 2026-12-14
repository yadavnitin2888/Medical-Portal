import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import '../css/Auth.css';

const ROLE_CONFIG = {
  doctor: {
    eyebrow: 'Clinical Workspace',
    headline: 'Precision tools for modern medical teams.',
    points: [
      'Manage linked patient rosters & schedules',
      'Issue structured digital prescriptions (Rx)',
      'Upload encrypted medical PDFs to Cloudinary',
    ],
  },
  patient: {
    eyebrow: 'Patient Health Hub',
    headline: 'Your entire care journey, in one secure place.',
    points: [
      'Book consultations with your linked specialists',
      'Inspect digital prescriptions & dosage schedules',
      'Access vitals trends and lab PDFs 24/7',
    ],
  },
  admin: {
    eyebrow: 'Platform Governance',
    headline: 'Real-time oversight and clinical verification.',
    points: [
      'Verify and approve clinician registrations',
      'Monitor platform-wide appointments & rosters',
      'Inspect immutable security audit logs',
    ],
  },
};

const AuthLayout = ({ role = 'doctor', children }) => {
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.doctor;

  return (
    <div className="auth-split-page">
      <aside className={`auth-editorial-panel role-${role}`}>
        <div className="auth-editorial-glow" aria-hidden="true" />
        <div className="auth-editorial-top">
          <Link to="/" className="auth-brand-link" aria-label="MedPortal Home">
            <img src="/medportal-logo.png" alt="MedPortal" className="auth-brand-img" />
          </Link>
        </div>

        <div className="auth-editorial-body">
          <span className="auth-editorial-eyebrow">{cfg.eyebrow}</span>
          <h1 className="auth-editorial-headline">{cfg.headline}</h1>
          <ul className="auth-editorial-list">
            {cfg.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>

        <div className="auth-editorial-footer">
          <span>JWT Role-Isolated</span>
          <span>&bull;</span>
          <span>bcrypt Encrypted</span>
          <span>&bull;</span>
          <span>Cloud Vault</span>
        </div>
      </aside>

      <main className="auth-form-panel">
        <div className="auth-form-container">
          <Link to="/" className="auth-back-link">
            &larr; Back to Medical Portal Home
          </Link>
          <div className="auth-card">{children}</div>
        </div>
      </main>
    </div>
  );
};

AuthLayout.propTypes = {
  role: PropTypes.oneOf(['doctor', 'patient', 'admin']),
  children: PropTypes.node.isRequired,
};

export default AuthLayout;
