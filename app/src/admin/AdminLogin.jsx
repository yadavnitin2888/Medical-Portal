import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL, DEMO_CREDENTIALS } from '../utils/api';
import '../css/Auth.css';

const AdminLogin = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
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
      email.trim().toLowerCase() === DEMO_CREDENTIALS.admin.email &&
      password === DEMO_CREDENTIALS.admin.password
    ) {
      localStorage.setItem('Atoken', 'demo-admin-token');
      setMessage('Demo Admin login successful! Redirecting...');
      navigate('/admin/dashboard');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/admin/login`, { email, password });
      localStorage.setItem('Atoken', res.data.token);
      setMessage('Login successful');
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    loginWithCredentials(formData.email, formData.password);
  };

  const handleFillDemo = () => {
    const { email, password } = DEMO_CREDENTIALS.admin;
    setFormData({ email, password });
    loginWithCredentials(email, password);
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-link">&larr; Back to Medical Portal Home</Link>

      <div className="auth-card">
        <span className="auth-badge doctor">Super Admin</span>
        <h2 className="auth-title">Admin Sign In</h2>
        <p className="auth-subtitle">
          Verify doctors, monitor platform activity, and inspect security audit logs.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Admin Email</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="admin@medportal.com" className="form-input" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Enter admin password" className="form-input" required />
          </div>
          <button type="submit" className="auth-submit doctor" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In to Admin Panel'}
          </button>
        </form>

        {error && <p className="auth-alert error">{error}</p>}
        {message && <p className="auth-alert success">{message}</p>}

        <div className="auth-demo-box">
          <div className="auth-demo-header">
            <span>Demo Admin Credentials</span>
            <button type="button" onClick={handleFillDemo} className="auth-demo-btn">Fill &amp; Login</button>
          </div>
          <div className="auth-demo-creds">
            <div>Email: <code>{DEMO_CREDENTIALS.admin.email}</code></div>
            <div>Password: <code>{DEMO_CREDENTIALS.admin.password}</code></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
