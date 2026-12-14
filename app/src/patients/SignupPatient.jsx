import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../utils/api';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import '../css/Auth.css';

const SignupPatient = () => {
  const [formData, setFormData] = useState({
    name: '',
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/patient/signup`, formData);
      setMessage(response.data.message);
      setTimeout(() => {
        navigate('/patient/login');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error registering patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="auth-back-link">
        &larr; Back to Medical Portal Home
      </Link>

      <div className="auth-card">
        <span className="auth-badge patient">Patient Portal</span>
        <h2 className="auth-title">Create Patient Account</h2>
        <p className="auth-subtitle">
          Sign up to connect with your doctors and view your care details.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="John Doe"
              required
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="patient@example.com"
              required
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="8+ chars, upper, lower, digit & symbol"
              required
              className="form-input"
            />
            <PasswordStrengthMeter password={formData.password} />
          </div>
          <button type="submit" className="auth-submit patient" disabled={loading}>
            {loading ? 'Creating Account...' : 'Register Patient'}
          </button>
        </form>

        {error && <p className="auth-alert error">{error}</p>}
        {message && <p className="auth-alert success">{message}</p>}

        <p className="auth-footer-link">
          Already have an account? <Link to="/patient/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default SignupPatient;
