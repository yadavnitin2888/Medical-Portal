import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  API_BASE_URL,
  DEMO_ADMIN_DATA,
  isDemoAdminToken,
  loadDemoState,
  saveDemoState,
} from '../utils/api';
import '../css/Panel.css';
import PortalChatbot from '../components/PortalChatbot';
import ProfileSettings from '../components/ProfileSettings';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(DEMO_ADMIN_DATA.stats);
  const [adminProfile, setAdminProfile] = useState(DEMO_ADMIN_DATA.admin);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [isDemo, setIsDemo] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('Atoken');
    if (!token) {
      navigate('/admin/login');
      return;
    }

    if (isDemoAdminToken(token)) {
      const saved = loadDemoState('medportal_demo_admin_v1', DEMO_ADMIN_DATA);
      setIsDemo(true);
      setAdminProfile(saved.admin || DEMO_ADMIN_DATA.admin);
      setStats(saved.stats || DEMO_ADMIN_DATA.stats);
      setDoctors(saved.doctors || DEMO_ADMIN_DATA.doctors);
      setPatients(saved.patients || DEMO_ADMIN_DATA.patients);
      setAppointments(saved.appointments || DEMO_ADMIN_DATA.appointments);
      setAuditLogs(saved.auditLogs || DEMO_ADMIN_DATA.auditLogs);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    const fetchAdminData = async () => {
      try {
        const [ovRes, docRes, patRes, apptRes, logRes, profRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/admin/overview`, { headers }),
          axios.get(`${API_BASE_URL}/admin/doctors`, { headers }),
          axios.get(`${API_BASE_URL}/admin/patients`, { headers }).catch(() => ({ data: { patients: [] } })),
          axios.get(`${API_BASE_URL}/admin/appointments`, { headers }).catch(() => ({ data: { appointments: [] } })),
          axios.get(`${API_BASE_URL}/admin/audit-logs`, { headers }),
          axios.get(`${API_BASE_URL}/admin/profile`, { headers }).catch(() => ({ data: { admin: DEMO_ADMIN_DATA.admin } })),
        ]);
        setStats(ovRes.data.stats);
        setDoctors(docRes.data.doctors || []);
        setPatients(patRes.data.patients || []);
        setAppointments(apptRes.data.appointments || []);
        setAuditLogs(logRes.data.logs || []);
        if (profRes.data.admin) setAdminProfile(profRes.data.admin);
      } catch {
        setError('Error loading Admin Panel. Please sign in again.');
      }
    };
    fetchAdminData();
  }, [navigate]);

  const handleVerifyDoctor = async (doctorId, status) => {
    try {
      if (!isDemo) {
        await axios.post(
          `${API_BASE_URL}/admin/verify-doctor`,
          { doctorId, status },
          { headers: { Authorization: `Bearer ${localStorage.getItem('Atoken')}` } },
        );
      }
      setDoctors((prev) => prev.map((d) => (d.doctorid === doctorId ? { ...d, status } : d)));
      setAuditLogs((prev) => [
        {
          logid: Date.now(),
          actorrole: 'admin',
          actorid: 1,
          action: 'DOCTOR_VERIFICATION',
          details: `Doctor #${doctorId} marked as ${status}`,
          createdat: new Date().toISOString(),
        },
        ...prev,
      ]);
      setStatusMsg(`Doctor #${doctorId} updated to ${status}.`);
      setTimeout(() => setStatusMsg(''), 3500);
    } catch {
      setError('Failed to update verification status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('Atoken');
    navigate('/');
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  useEffect(() => {
    if (!isDemo || doctors.length === 0) return;
    saveDemoState('medportal_demo_admin_v1', {
      admin: adminProfile,
      stats,
      doctors,
      patients,
      appointments,
      auditLogs,
    });
  }, [isDemo, adminProfile, stats, doctors, patients, appointments, auditLogs]);

  const handleUpdateProfile = async (updatedForm) => {
    setError('');
    try {
      if (isDemo) {
        setAdminProfile((prev) => ({ ...prev, ...updatedForm }));
      } else {
        const res = await axios.put(`${API_BASE_URL}/admin/profile`, updatedForm, {
          headers: { Authorization: `Bearer ${localStorage.getItem('Atoken')}` },
        });
        setAdminProfile(res.data.admin);
      }
      setStatusMsg('Admin profile updated successfully!');
      setTimeout(() => setStatusMsg(''), 3500);
    } catch (err) {
      setError(err.response?.data?.error || 'Error updating admin profile');
    }
  };

  const totalPatientsCount = patients.length || stats.totalPatients;
  const totalAppointmentsCount = appointments.length || stats.totalAppointments;
  const totalDoctorsCount = doctors.length || stats.totalDoctors;

  return (
    <div className="panel-layout">
      <aside className={`panel-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <img src="/medportal-logo.png" alt="MedPortal" className="sidebar-logo-img" />
        </div>

        <nav className="sidebar-nav">
          <button className={`sidebar-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => switchTab('overview')}>
            <span className="sidebar-item-left">Overview</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'verification' ? 'active' : ''}`} onClick={() => switchTab('verification')}>
            <span className="sidebar-item-left">Doctor Verification</span>
            <span className="sidebar-badge amber">{doctors.filter((d) => d.status === 'pending').length}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'patients' ? 'active' : ''}`} onClick={() => switchTab('patients')}>
            <span className="sidebar-item-left">Patients</span>
            <span className="sidebar-badge blue">{totalPatientsCount}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'appointments' ? 'active' : ''}`} onClick={() => switchTab('appointments')}>
            <span className="sidebar-item-left">Appointments</span>
            <span className="sidebar-badge green">{totalAppointmentsCount}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => switchTab('audit')}>
            <span className="sidebar-item-left">Audit Logs</span>
            <span className="sidebar-badge blue">{auditLogs.length}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => switchTab('settings')}>
            <span className="sidebar-item-left">Profile Settings</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-logout" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <main className="panel-main">
        <div className="panel-mobile-bar">
          <strong>Admin Panel</strong>
          <button className="panel-mobile-btn" onClick={() => setSidebarOpen((v) => !v)}>
            {sidebarOpen ? '✕' : '☰'}
          </button>
        </div>

        <section className="welcome-banner">
          <div className="welcome-left">
            <div className="welcome-avatar">
              {adminProfile?.profileImage || adminProfile?.profileimage ? (
                <img src={adminProfile.profileImage || adminProfile.profileimage} alt={adminProfile.name || 'Admin'} />
              ) : (
                'SA'
              )}
            </div>
            <div className="welcome-text">
              <h1>{adminProfile?.name || 'MedPortal Super Admin'}</h1>
              <p>Platform Governance, Doctor Verification &amp; Security Audit Logs {isDemo ? '• Demo Session' : ''}</p>
            </div>
          </div>
          <div className="welcome-meta">
            <span className="welcome-pill">{doctors.filter((d) => d.status === 'pending').length} Pending Reviews</span>
          </div>
        </section>

        {error && <div className="dash-alert error">{error}</div>}
        {statusMsg && <div className="dash-alert success">{statusMsg}</div>}

        <section className="feature-summary-grid">
          <div className="summary-card" onClick={() => switchTab('verification')}>
            <div className="summary-icon teal">DR</div>
            <h3>Total Doctors</h3>
            <p>Verify licenses and manage clinical accounts.</p>
            <div className="summary-pills"><span className="mini-pill teal">{totalDoctorsCount} Registered</span></div>
          </div>
          <div className="summary-card" onClick={() => switchTab('patients')}>
            <div className="summary-icon blue">PT</div>
            <h3>Total Patients</h3>
            <p>View all registered patients across the portal.</p>
            <div className="summary-pills"><span className="mini-pill blue">{totalPatientsCount} Registered</span></div>
          </div>
          <div className="summary-card" onClick={() => switchTab('appointments')}>
            <div className="summary-icon green">AP</div>
            <h3>Appointments</h3>
            <p>Monitor scheduled, pending, and completed visits.</p>
            <div className="summary-pills"><span className="mini-pill green">{totalAppointmentsCount} Booked</span></div>
          </div>
          <div className="summary-card" onClick={() => switchTab('audit')}>
            <div className="summary-icon amber">LOG</div>
            <h3>Audit Events</h3>
            <p>Track security and verification actions.</p>
            <div className="summary-pills"><span className="mini-pill amber">{auditLogs.length} Logged</span></div>
          </div>
        </section>

        {(activeTab === 'overview' || activeTab === 'verification') && (
          <section className="panel-card">
            <div className="panel-card-head"><h3>Doctor Verification Queue</h3></div>
            <div className="table-wrap">
              <table className="dash-table">
                <thead>
                  <tr><th>Doctor</th><th>Email</th><th>Specialty</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc.doctorid}>
                      <td>{doc.name}</td>
                      <td>{doc.email}</td>
                      <td>{doc.specialty}</td>
                      <td><span className={`status-badge ${doc.status}`}>{doc.status}</span></td>
                      <td className="action-cell">
                        <button className="dash-btn primary-teal" onClick={() => handleVerifyDoctor(doc.doctorid, 'approved')}>Approve</button>
                        <button className="dash-btn danger" onClick={() => handleVerifyDoctor(doc.doctorid, 'rejected')}>Reject</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {(activeTab === 'overview' || activeTab === 'patients') && (
          <section className="panel-card">
            <div className="panel-card-head">
              <h3>Registered Patients ({totalPatientsCount})</h3>
            </div>
            <div className="table-wrap">
              <table className="dash-table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Phone</th><th>Blood Group</th></tr>
                </thead>
                <tbody>
                  {patients.length === 0 ? (
                    <tr><td colSpan="4" className="empty-cell">No patients found.</td></tr>
                  ) : (
                    patients.map((p) => (
                      <tr key={p.patientid}>
                        <td>{p.name}</td>
                        <td>{p.email}</td>
                        <td>{p.phone || '—'}</td>
                        <td>{p.bloodgroup || '—'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {(activeTab === 'overview' || activeTab === 'appointments') && (
          <section className="panel-card">
            <div className="panel-card-head">
              <h3>All Appointments ({totalAppointmentsCount})</h3>
            </div>
            <div className="table-wrap">
              <table className="dash-table">
                <thead>
                  <tr><th>Doctor</th><th>Patient</th><th>Date &amp; Time</th><th>Reason</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {appointments.length === 0 ? (
                    <tr><td colSpan="5" className="empty-cell">No appointments found.</td></tr>
                  ) : (
                    appointments.map((a) => (
                      <tr key={a.appointmentid}>
                        <td>{a.doctorname}</td>
                        <td>{a.patientname}</td>
                        <td>{a.appointmentdate} • {a.appointmenttime}</td>
                        <td>{a.reason || '—'}</td>
                        <td><span className={`status-badge ${a.status}`}>{a.status}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {(activeTab === 'overview' || activeTab === 'audit') && (
          <section className="panel-card">
            <div className="panel-card-head"><h3>Security Audit Logs</h3></div>
            <div className="table-wrap">
              <table className="dash-table">
                <thead>
                  <tr><th>Time</th><th>Role</th><th>Action</th><th>Details</th></tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => (
                    <tr key={log.logid}>
                      <td>{new Date(log.createdat).toLocaleString()}</td>
                      <td>{log.actorrole}</td>
                      <td><strong>{log.action}</strong></td>
                      <td>{log.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'settings' && (
          <ProfileSettings
            role="admin"
            profile={adminProfile}
            onSave={handleUpdateProfile}
            saving={false}
          />
        )}
      </main>

      <PortalChatbot
        role="admin"
        userName={adminProfile?.name || 'Super Admin'}
        context={{
          stats: {
            ...stats,
            totalDoctors: totalDoctorsCount,
            totalPatients: totalPatientsCount,
            totalAppointments: totalAppointmentsCount,
          },
          doctors,
          auditLogs,
        }}
        actions={{
          switchTab,
          verifyDoctor: handleVerifyDoctor,
        }}
      />
    </div>
  );
};

export default AdminDashboard;
