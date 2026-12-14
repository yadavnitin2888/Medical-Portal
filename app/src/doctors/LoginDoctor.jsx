import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL, DEMO_CREDENTIALS } from '../utils/api';
import '../css/Auth.css';

const LoginDoctor = () => {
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
      email.trim().toLowerCase() === DEMO_CREDENTIALS.doctor.email &&
      password === DEMO_CREDENTIALS.doctor.password
    ) {
      localStorage.setItem('Dtoken', 'demo-doctor-token');
      setMessage('Demo login successful! Redirecting to Doctor Dashboard...');
      navigate('/doctor/dashboard');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/doctor/login`, {
        email,
        password,
      });
      setMessage('Login successful');
      localStorage.setItem('Dtoken', response.data.token);
      navigate('/doctor/dashboard');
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
    const { email, password } = DEMO_CREDENTIALS.doctor;
    setFormData({ email, password });
    loginWithCredentials(email, password);
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-link">
        &larr; Back to Medical Portal Home
      </Link>

      <div className="auth-card">
        <span className="auth-badge doctor">Doctor Portal</span>
        <h2 className="auth-title">Doctor Sign In</h2>
        <p className="auth-subtitle">
          Access your clinical dashboard, medical PDFs, and linked patients.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="doctor@hospital.com"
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
          <button type="submit" className="auth-submit doctor" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In to Doctor Dashboard'}
          </button>
        </form>

        {error && <p className="auth-alert error">{error}</p>}
        {message && <p className="auth-alert success">{message}</p>}

        <div className="auth-demo-box">
          <div className="auth-demo-header">
            <span>Demo Doctor Credentials</span>
            <button type="button" onClick={handleFillDemo} className="auth-demo-btn">
              Fill &amp; Login
            </button>
          </div>
          <div className="auth-demo-creds">
            <div>
              Email: <code>{DEMO_CREDENTIALS.doctor.email}</code>
            </div>
            <div>
              Password: <code>{DEMO_CREDENTIALS.doctor.password}</code>
            </div>
          </div>
        </div>

        <p className="auth-footer-link">
          Don&apos;t have an account? <Link to="/doctor/signup">Create Doctor Account</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginDoctor;
