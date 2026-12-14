import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const ProfileSettings = ({ role, profile, onSave, saving }) => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    profileImage: '',
    specialty: '',
    hospital: '',
    bio: '',
    bloodGroup: '',
    emergencyContact: '',
  });

  useEffect(() => {
    if (!profile) return;
    setForm({
      name: profile.name || '',
      email: profile.email || '',
      phone: profile.phone || '',
      address: profile.address || '',
      profileImage: profile.profileImage || profile.profileimage || '',
      specialty: profile.specialty || '',
      hospital: profile.hospital || '',
      bio: profile.bio || '',
      bloodGroup: profile.bloodGroup || profile.bloodgroup || '',
      emergencyContact: profile.emergencyContact || profile.emergencycontact || '',
    });
  }, [profile]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, profileImage: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  const initials = (form.name || role)
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <section className="panel-card">
      <div className="panel-card-head">
        <h3>Profile &amp; Account Settings</h3>
      </div>

      <form onSubmit={handleSubmit} className="profile-settings-form">
        <div className="profile-avatar-row">
          <div className="profile-avatar-preview">
            {form.profileImage ? (
              <img src={form.profileImage} alt="Profile preview" />
            ) : (
              <span>{initials || 'U'}</span>
            )}
          </div>
          <div className="profile-avatar-controls">
            <label className="dash-btn outline-blue" style={{ cursor: 'pointer' }}>
              Upload Profile Photo
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
            </label>
            {form.profileImage && (
              <button
                type="button"
                className="dash-btn danger"
                onClick={() => setForm((prev) => ({ ...prev, profileImage: '' }))}
              >
                Remove Photo
              </button>
            )}
            <input
              type="url"
              name="profileImage"
              value={form.profileImage}
              onChange={handleChange}
              placeholder="Or paste profile image URL (https://...)"
              className="panel-input"
            />
          </div>
        </div>

        <div className="panel-form-grid">
          <div>
            <label className="profile-field-label">Full Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="panel-input"
            />
          </div>
          <div>
            <label className="profile-field-label">Email Address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              className="panel-input"
            />
          </div>
          <div>
            <label className="profile-field-label">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              className="panel-input"
            />
          </div>
          <div>
            <label className="profile-field-label">Address</label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Street, City, State"
              className="panel-input"
            />
          </div>

          {role === 'doctor' && (
            <>
              <div>
                <label className="profile-field-label">Specialty</label>
                <input
                  type="text"
                  name="specialty"
                  value={form.specialty}
                  onChange={handleChange}
                  required
                  className="panel-input"
                />
              </div>
              <div>
                <label className="profile-field-label">Hospital / Clinic</label>
                <input
                  type="text"
                  name="hospital"
                  value={form.hospital}
                  onChange={handleChange}
                  placeholder="City General Hospital"
                  className="panel-input"
                />
              </div>
            </>
          )}

          {role === 'patient' && (
            <>
              <div>
                <label className="profile-field-label">Blood Group</label>
                <input
                  type="text"
                  name="bloodGroup"
                  value={form.bloodGroup}
                  onChange={handleChange}
                  placeholder="e.g. O+, A+, B-"
                  className="panel-input"
                />
              </div>
              <div>
                <label className="profile-field-label">Emergency Contact</label>
                <input
                  type="text"
                  name="emergencyContact"
                  value={form.emergencyContact}
                  onChange={handleChange}
                  placeholder="Name & phone number"
                  className="panel-input"
                />
              </div>
            </>
          )}
        </div>

        {role === 'doctor' && (
          <div style={{ marginBottom: '14px' }}>
            <label className="profile-field-label">Professional Bio</label>
            <textarea
              name="bio"
              rows="3"
              value={form.bio}
              onChange={handleChange}
              placeholder="Short clinical background and experience..."
              className="panel-input"
            />
          </div>
        )}

        <button type="submit" className="dash-btn primary-teal" disabled={saving}>
          {saving ? 'Updating Profile...' : 'Update Profile'}
        </button>
      </form>
    </section>
  );
};

ProfileSettings.propTypes = {
  role: PropTypes.string.isRequired,
  profile: PropTypes.object,
  onSave: PropTypes.func.isRequired,
  saving: PropTypes.bool,
};

export default ProfileSettings;
