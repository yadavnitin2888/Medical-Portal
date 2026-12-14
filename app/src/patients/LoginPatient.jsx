import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL, DEMO_CREDENTIALS } from '../utils/api';
import '../css/Auth.css';

const LoginPatient = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const loginWithCredentials = async (email, password) => {
    setError('');
    setMessage('');

    if (
      email.trim().toLowerCase() === DEMO_CREDENTIALS.patient.email &&
      password === DEMO_CREDENTIALS.patient.password
    ) {
      localStorage.setItem('token', 'demo-patient-token');
      setMessage('Demo login successful! Redirecting to Patient Dashboard...');
      navigate('/patient/dashboard');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/patient/login`, {
        email,
        password,
      });
      setMessage('Login successful');
      localStorage.setItem('token', response.data.token);
      navigate('/patient/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Error logging in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    loginWithCredentials(formData.email, formData.password);
  };

  const handleFillDemo = () => {
    const { email, password } = DEMO_CREDENTIALS.patient;
    setFormData({ email, password });
    loginWithCredentials(email, password);
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-link">
        &larr; Back to Medical Portal Home
      </Link>

      <div className="auth-card">
        <span className="auth-badge patient">Patient Portal</span>
        <h2 className="auth-title">Patient Sign In</h2>
        <p className="auth-subtitle">
          View your patient profile and the doctors linked to your care.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="patient@example.com"
              className="form-input"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="form-input"
              required
            />
          </div>
          <button type="submit" className="auth-submit patient" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In to Patient Dashboard'}
          </button>
        </form>

        {error && <p className="auth-alert error">{error}</p>}
        {message && <p className="auth-alert success">{message}</p>}

        <div className="auth-demo-box">
          <div className="auth-demo-header">
            <span>Demo Patient Credentials</span>
            <button type="button" onClick={handleFillDemo} className="auth-demo-btn">
              Fill &amp; Login
            </button>
          </div>
          <div className="auth-demo-creds">
            <div>
              Email: <code>{DEMO_CREDENTIALS.patient.email}</code>
            </div>
            <div>
              Password: <code>{DEMO_CREDENTIALS.patient.password}</code>
            </div>
          </div>
        </div>

        <p className="auth-footer-link">
          Don&apos;t have an account? <Link to="/patient/signup">Create Patient Account</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPatient;
