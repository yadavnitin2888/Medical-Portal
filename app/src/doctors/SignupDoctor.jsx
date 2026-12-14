import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../utils/api';
import PasswordStrengthMeter from '../components/PasswordStrengthMeter';
import '../css/Auth.css';

const SignupDoctor = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    specialty: '',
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
      const response = await axios.post(`${API_BASE_URL}/doctor/signup`, formData);
      setMessage(response.data.message);
      setTimeout(() => {
        navigate('/doctor/login');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error registering doctor');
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
        <span className="auth-badge doctor">Doctor Portal</span>
        <h2 className="auth-title">Create Doctor Account</h2>
        <p className="auth-subtitle">
          Register your medical profile to manage patient records and PDFs.
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Dr. Jane Doe"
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
              placeholder="doctor@hospital.com"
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
          <div className="form-group">
            <label className="form-label">Specialty</label>
            <input
              type="text"
              name="specialty"
              value={formData.specialty}
              onChange={handleChange}
              placeholder="e.g. Cardiology"
              required
              className="form-input"
            />
          </div>
          <button type="submit" className="auth-submit doctor" disabled={loading}>
            {loading ? 'Creating Account...' : 'Register Doctor'}
          </button>
        </form>

        {error && <p className="auth-alert error">{error}</p>}
        {message && <p className="auth-alert success">{message}</p>}

        <p className="auth-footer-link">
          Already have an account? <Link to="/doctor/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default SignupDoctor;
