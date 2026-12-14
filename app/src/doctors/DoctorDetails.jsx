import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  API_BASE_URL,
  DEMO_DOCTOR_DATA,
  isDemoDoctorToken,
  loadDemoState,
  saveDemoState,
} from '../utils/api';
import '../css/Doctor/DoctorDetails.css';
import '../css/Panel.css';
import PortalChatbot from '../components/PortalChatbot';
import ProfileSettings from '../components/ProfileSettings';

const DoctorDetails = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [doctor, setDoctor] = useState(null);
  const [availablePatients, setAvailablePatients] = useState([]);
  const [myPatients, setMyPatients] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [vitals, setVitals] = useState([]);

  const [patientSearch, setPatientSearch] = useState('');
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfMessage, setPdfMessage] = useState('');
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [isDemo, setIsDemo] = useState(false);

  // Forms state
  const [apptForm, setApptForm] = useState({ patientId: '', appointmentDate: '', appointmentTime: '10:00 AM', reason: '' });
  const [rxForm, setRxForm] = useState({ patientId: '', diagnosis: '', notes: '', medicineName: '', dosage: '', frequency: '', duration: '' });
  const [vitalForm, setVitalForm] = useState({ patientId: '', bloodPressure: '', bloodSugar: '', heartRate: '', weightKg: '' });

  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem('Dtoken');
    if (!token) {
      navigate('/doctor/login');
      return;
    }

    if (isDemoDoctorToken(token)) {
      const saved = loadDemoState('medportal_demo_doctor_v1', DEMO_DOCTOR_DATA);
      setIsDemo(true);
      setDoctor(saved.doctor);
      setAvailablePatients(saved.availablePatients);
      setMyPatients(saved.myPatients);
      setPdfs(saved.pdfs);
      setAppointments(saved.appointments);
      setPrescriptions(saved.prescriptions);
      setVitals(saved.vitals);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    const fetchAll = async () => {
      try {
        const [docRes, availRes, myRes, pdfRes, apptRes, rxRes, vitRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/doctor/details`, { headers }),
          axios.get(`${API_BASE_URL}/doctor/available-patients`, { headers }),
          axios.get(`${API_BASE_URL}/doctor/my-patients`, { headers }),
          axios.get(`${API_BASE_URL}/doctor/pdfs`, { headers }),
          axios.get(`${API_BASE_URL}/doctor/appointments`, { headers }).catch(() => ({ data: { appointments: [] } })),
          axios.get(`${API_BASE_URL}/doctor/prescriptions`, { headers }).catch(() => ({ data: { prescriptions: [] } })),
          axios.get(`${API_BASE_URL}/doctor/vitals`, { headers }).catch(() => ({ data: { vitals: [] } })),
        ]);
        setDoctor(docRes.data.doctor);
        const availArr = Object.keys(availRes.data.patients || {}).map((k) => ({ id: k, ...availRes.data.patients[k] }));
        setAvailablePatients(availArr);
        setMyPatients(myRes.data.patients || []);
        setPdfs(pdfRes.data.pdfs || []);
        setAppointments(apptRes.data.appointments || []);
        setPrescriptions(rxRes.data.prescriptions || []);
        setVitals(vitRes.data.vitals || []);
      } catch (err) {
        setError('Error loading doctor dashboard. Please sign in again.');
      }
    };
    fetchAll();
  }, [navigate]);

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(''), 4000);
  };

  useEffect(() => {
    if (!isDemo || !doctor) return;
    saveDemoState('medportal_demo_doctor_v1', {
      doctor,
      availablePatients,
      myPatients,
      pdfs,
      appointments,
      prescriptions,
      vitals,
    });
  }, [isDemo, doctor, availablePatients, myPatients, pdfs, appointments, prescriptions, vitals]);

  const handleSaveChanges = () => {
    if (isDemo && doctor) {
      saveDemoState('medportal_demo_doctor_v1', {
        doctor,
        availablePatients,
        myPatients,
        pdfs,
        appointments,
        prescriptions,
        vitals,
      });
    }
    notify('All changes saved!');
  };

  const handleResetDemo = () => {
    localStorage.removeItem('medportal_demo_doctor_v1');
    setDoctor(DEMO_DOCTOR_DATA.doctor);
    setAvailablePatients(DEMO_DOCTOR_DATA.availablePatients);
    setMyPatients(DEMO_DOCTOR_DATA.myPatients);
    setPdfs(DEMO_DOCTOR_DATA.pdfs);
    setAppointments(DEMO_DOCTOR_DATA.appointments);
    setPrescriptions(DEMO_DOCTOR_DATA.prescriptions);
    setVitals(DEMO_DOCTOR_DATA.vitals);
    notify('Demo data reset to defaults.');
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('Dtoken');
    navigate('/');
  };

  const handleUpdateProfile = async (updatedForm) => {
    setError('');
    setLoading(true);
    try {
      if (isDemo) {
        setDoctor((prev) => ({ ...prev, ...updatedForm }));
      } else {
        const res = await axios.put(`${API_BASE_URL}/doctor/profile`, updatedForm, {
          headers: { Authorization: `Bearer ${localStorage.getItem('Dtoken')}` },
        });
        setDoctor(res.data.doctor);
      }
      notify('Doctor profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.error || 'Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePdfUpload = async (e) => {
    e.preventDefault();
    if (!pdfFile) return;
    setError('');
    setPdfMessage('');
    setLoading(true);
    try {
      if (isDemo) {
        const newPdf = { pdfid: Date.now(), filepath: URL.createObjectURL(pdfFile), uploaddate: new Date().toISOString() };
        setPdfs((prev) => [newPdf, ...prev]);
        setPdfMessage('PDF uploaded to demo session!');
      } else {
        const formData = new FormData();
        formData.append('pdf', pdfFile);
        const token = localStorage.getItem('Dtoken');
        const res = await axios.post(`${API_BASE_URL}/doctor/upload-pdf`, formData, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
        });
        setPdfs((prev) => [res.data.pdf, ...prev]);
        setPdfMessage('PDF uploaded successfully!');
      }
      setPdfFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      setError('Error uploading PDF');
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePdf = async (pdfId) => {
    try {
      if (!isDemo) {
        await axios.post(`${API_BASE_URL}/doctor/delete-pdf`, { pdfId }, { headers: { Authorization: `Bearer ${localStorage.getItem('Dtoken')}` } });
      }
      setPdfs((prev) => prev.filter((p) => p.pdfid !== pdfId));
    } catch {
      setError('Error deleting PDF');
    }
  };

  const handleLinkPatient = async (patientId) => {
    try {
      if (!isDemo) {
        await axios.post(`${API_BASE_URL}/doctor/link-patient`, { patientId }, { headers: { Authorization: `Bearer ${localStorage.getItem('Dtoken')}` } });
      }
      const p = availablePatients.find((item) => item.patientid === patientId);
      if (p) {
        setAvailablePatients((prev) => prev.filter((item) => item.patientid !== patientId));
        setMyPatients((prev) => [...prev, { ...p, lastVisit: 'Today', status: 'Active' }]);
        notify(`${p.name} linked to your care roster.`);
      }
    } catch {
      setError('Error linking patient');
    }
  };

  const handleUnlinkPatient = async (patientId) => {
    try {
      if (!isDemo) {
        await axios.post(`${API_BASE_URL}/doctor/unlink-patient`, { patientId }, { headers: { Authorization: `Bearer ${localStorage.getItem('Dtoken')}` } });
      }
      const p = myPatients.find((item) => item.patientid === patientId);
      if (p) {
        setMyPatients((prev) => prev.filter((item) => item.patientid !== patientId));
        setAvailablePatients((prev) => [...prev, p]);
        notify(`${p.name} unlinked.`);
      }
    } catch {
      setError('Error unlinking patient');
    }
  };

  const handleCreateAppointment = async (e) => {
    e.preventDefault();
    const patient = myPatients.find((p) => String(p.patientid) === String(apptForm.patientId));
    if (!patient) return;

    try {
      if (!isDemo) {
        await axios.post(`${API_BASE_URL}/doctor/appointments`, apptForm, {
          headers: { Authorization: `Bearer ${localStorage.getItem('Dtoken')}` },
        });
      }
      const newAppt = {
        appointmentid: Date.now(),
        patientid: patient.patientid,
        patientname: patient.name,
        patientemail: patient.email,
        appointmentdate: apptForm.appointmentDate,
        appointmenttime: apptForm.appointmentTime,
        reason: apptForm.reason,
        status: 'confirmed',
      };
      setAppointments((prev) => [newAppt, ...prev]);
      setApptForm({ patientId: '', appointmentDate: '', appointmentTime: '10:00 AM', reason: '' });
      notify('Appointment scheduled successfully.');
    } catch {
      setError('Error scheduling appointment');
    }
  };

  const handleAppointmentStatus = async (appointmentId, status) => {
    try {
      if (!isDemo) {
        await axios.post(
          `${API_BASE_URL}/doctor/appointments/status`,
          { appointmentId, status },
          { headers: { Authorization: `Bearer ${localStorage.getItem('Dtoken')}` } },
        );
      }
      setAppointments((prev) => prev.map((a) => (a.appointmentid === appointmentId ? { ...a, status } : a)));
    } catch {
      setError('Error updating appointment');
    }
  };

  const handleCreatePrescription = async (e) => {
    e.preventDefault();
    const patient = myPatients.find((p) => String(p.patientid) === String(rxForm.patientId));
    if (!patient) return;

    const payload = {
      patientId: rxForm.patientId,
      diagnosis: rxForm.diagnosis,
      notes: rxForm.notes,
      medicines: [
        {
          medicineName: rxForm.medicineName,
          dosage: rxForm.dosage,
          frequency: rxForm.frequency,
          duration: rxForm.duration,
        },
      ],
    };

    try {
      if (!isDemo) {
        await axios.post(`${API_BASE_URL}/doctor/prescriptions`, payload, {
          headers: { Authorization: `Bearer ${localStorage.getItem('Dtoken')}` },
        });
      }
      const newRx = {
        prescriptionid: Date.now(),
        patientid: patient.patientid,
        patientname: patient.name,
        diagnosis: rxForm.diagnosis,
        notes: rxForm.notes,
        createdat: new Date().toISOString(),
        medicines: [
          {
            medicineid: Date.now() + 1,
            medicinename: rxForm.medicineName,
            dosage: rxForm.dosage,
            frequency: rxForm.frequency,
            duration: rxForm.duration,
          },
        ],
      };
      setPrescriptions((prev) => [newRx, ...prev]);
      setRxForm({ patientId: '', diagnosis: '', notes: '', medicineName: '', dosage: '', frequency: '', duration: '' });
      notify('Digital prescription created.');
    } catch {
      setError('Error creating prescription');
    }
  };

  const handleAddVitals = async (e) => {
    e.preventDefault();
    const patient = myPatients.find((p) => String(p.patientid) === String(vitalForm.patientId));
    if (!patient) return;

    try {
      if (!isDemo) {
        await axios.post(`${API_BASE_URL}/doctor/vitals`, vitalForm, {
          headers: { Authorization: `Bearer ${localStorage.getItem('Dtoken')}` },
        });
      }
      const newVital = {
        vitalid: Date.now(),
        patientid: patient.patientid,
        patientname: patient.name,
        bloodpressure: vitalForm.bloodPressure,
        bloodsugar: vitalForm.bloodSugar,
        heartrate: vitalForm.heartRate,
        weightkg: vitalForm.weightKg,
        recordedat: new Date().toISOString(),
      };
      setVitals((prev) => [newVital, ...prev]);
      setVitalForm({ patientId: '', bloodPressure: '', bloodSugar: '', heartRate: '', weightKg: '' });
      notify('Patient vitals recorded.');
    } catch {
      setError('Error recording vitals');
    }
  };

  const query = patientSearch.trim().toLowerCase();
  const filteredAvailable = availablePatients.filter(
    (p) => p.name?.toLowerCase().includes(query) || p.email?.toLowerCase().includes(query),
  );
  const filteredMyPatients = myPatients.filter(
    (p) => p.name?.toLowerCase().includes(query) || p.email?.toLowerCase().includes(query),
  );

  const initials = doctor?.name
    ? doctor.name.replace(/^Dr\.\s*/i, '').split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'DR';

  const now = new Date();
  const dateLabel = now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });
  const timeLabel = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="panel-layout">
      <aside className={`panel-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <img src="/medportal-logo.png" alt="MedPortal" className="sidebar-logo-img" />
        </div>

        <nav className="sidebar-nav">
          <button className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => switchTab('dashboard')}>
            <span className="sidebar-item-left">Dashboard</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'patients' ? 'active' : ''}`} onClick={() => switchTab('patients')}>
            <span className="sidebar-item-left">Patients</span>
            <span className="sidebar-badge blue">{myPatients.length}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'appointments' ? 'active' : ''}`} onClick={() => switchTab('appointments')}>
            <span className="sidebar-item-left">Appointments</span>
            <span className="sidebar-badge amber">{appointments.length}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => switchTab('reports')}>
            <span className="sidebar-item-left">Reports (PDFs)</span>
            <span className="sidebar-badge green">{pdfs.length}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'prescriptions' ? 'active' : ''}`} onClick={() => switchTab('prescriptions')}>
            <span className="sidebar-item-left">Write Rx</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'vitals' ? 'active' : ''}`} onClick={() => switchTab('vitals')}>
            <span className="sidebar-item-left">Vitals Monitor</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => switchTab('settings')}>
            <span className="sidebar-item-left">Profile Settings</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <button className="sidebar-logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="panel-main">
        <div className="panel-mobile-bar">
          <strong>Doctor Panel</strong>
          <button className="panel-mobile-btn" onClick={() => setSidebarOpen((v) => !v)}>
            {sidebarOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Welcome Banner */}
        <section className="welcome-banner">
          <div className="welcome-left">
            <div className="welcome-avatar">
              {doctor?.profileImage || doctor?.profileimage ? (
                <img src={doctor.profileImage || doctor.profileimage} alt={doctor?.name || 'Doctor'} />
              ) : (
                initials
              )}
            </div>
            <div className="welcome-text">
              <h1>Welcome, {doctor?.name || 'Doctor'}</h1>
              <p>
                {doctor?.specialty || 'Medical Specialist'} &bull; {doctor?.hospital || 'MedPortal Clinical Network'}
                {isDemo ? ' • Demo Session' : ''}
              </p>
            </div>
          </div>
          <div className="welcome-meta">
            <span className="welcome-pill">Today: {dateLabel}</span>
            <span className="welcome-pill">{timeLabel}</span>
          </div>
        </section>

        {error && <div className="dash-alert error">{error}</div>}
        {statusMsg && <div className="dash-alert success">{statusMsg}</div>}

        {activeTab === 'dashboard' && (
          <>
            {/* 4 Feature Summary Cards */}
            <section className="feature-summary-grid">
              <div className="summary-card" onClick={() => switchTab('patients')}>
                <div className="summary-icon teal">PT</div>
                <h3>Patient Records</h3>
                <p>Access and manage all your linked &amp; available patients.</p>
                <div className="summary-pills">
                  <span className="mini-pill blue">{myPatients.length} Active</span>
                  <span className="mini-pill teal">{availablePatients.length} Available</span>
                </div>
              </div>

              <div className="summary-card" onClick={() => switchTab('appointments')}>
                <div className="summary-icon green">AP</div>
                <h3>Appointments</h3>
                <p>Schedule, confirm, or complete upcoming consultations.</p>
                <div className="summary-pills">
                  <span className="mini-pill amber">{appointments.filter((a) => a.status === 'pending').length} Pending</span>
                  <span className="mini-pill cyan">{appointments.length} Total</span>
                </div>
              </div>

              <div className="summary-card" onClick={() => switchTab('reports')}>
                <div className="summary-icon blue">PDF</div>
                <h3>Medical Reports</h3>
                <p>Upload, view, and share patient PDFs securely via Cloudinary.</p>
                <div className="summary-pills">
                  <span className="mini-pill green">{pdfs.length} Uploaded</span>
                </div>
              </div>

              <div className="summary-card" onClick={() => switchTab('vitals')}>
                <div className="summary-icon amber">HR</div>
                <h3>Vitals Monitor</h3>
                <p>Track blood pressure, blood sugar, heart rate, and weight.</p>
                <div className="summary-pills">
                  <span className="mini-pill green">{vitals.length} Records</span>
                </div>
              </div>
            </section>

            {/* Quick Actions */}
            <section className="quick-actions-section">
              <h3>Quick Actions</h3>
              <div className="quick-actions-grid">
                <button className="quick-action-btn blue" onClick={() => switchTab('patients')}>
                  <span>+</span>
                  <span>Link Patient</span>
                </button>
                <button className="quick-action-btn green" onClick={() => switchTab('appointments')}>
                  <span>+</span>
                  <span>New Appointment</span>
                </button>
                <button className="quick-action-btn cyan" onClick={() => switchTab('prescriptions')}>
                  <span>Rx</span>
                  <span>Write Rx</span>
                </button>
                <button className="quick-action-btn amber" onClick={() => switchTab('reports')}>
                  <span>↑</span>
                  <span>Upload Report</span>
                </button>
                <button className="quick-action-btn rose" onClick={() => switchTab('vitals')}>
                  <span>♥</span>
                  <span>Record Vitals</span>
                </button>
              </div>
            </section>

            {/* Split Overview */}
            <section className="panel-split-grid">
              <div className="panel-card">
                <div className="panel-card-head">
                  <h3>Upcoming Appointments</h3>
                  <button className="panel-view-btn" onClick={() => switchTab('appointments')}>View All</button>
                </div>
                <div className="table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Date &amp; Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.slice(0, 4).map((a) => (
                        <tr key={a.appointmentid}>
                          <td>{a.patientname}</td>
                          <td>{a.appointmentdate} • {a.appointmenttime}</td>
                          <td><span className={`status-badge ${a.status}`}>{a.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel-card">
                <div className="panel-card-head">
                  <h3>Recent Patients</h3>
                  <button className="panel-view-btn" onClick={() => switchTab('patients')}>View All</button>
                </div>
                <div className="table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Email</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myPatients.slice(0, 4).map((p) => (
                        <tr key={p.patientid}>
                          <td>{p.name}</td>
                          <td>{p.email}</td>
                          <td><span className="status-badge active">{p.status || 'Active'}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'patients' && (
          <>
            <section className="dash-search-bar">
              <input
                type="search"
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                placeholder="Search available or linked patients by name or email..."
                aria-label="Search patients"
                className="dash-search-input"
              />
              <button
                type="button"
                onClick={handleSaveChanges}
                className="dash-btn primary-teal dash-save-btn"
              >
                Save
              </button>
              {isDemo && (
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="dash-btn outline-blue dash-save-btn"
                >
                  Reset
                </button>
              )}
            </section>

            <section className="panel-split-grid">
              <div className="panel-card">
                <div className="panel-card-head">
                  <h3>Available Patients ({filteredAvailable.length})</h3>
                </div>
                <div className="table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Name</th><th>Email</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {filteredAvailable.length === 0 ? (
                        <tr><td colSpan="3" className="empty-cell">No matching available patients.</td></tr>
                      ) : (
                        filteredAvailable.map((p) => (
                          <tr key={p.patientid}>
                            <td>{p.name}</td>
                            <td>{p.email}</td>
                            <td><button onClick={() => handleLinkPatient(p.patientid)} className="dash-btn primary-teal">Link</button></td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="panel-card">
                <div className="panel-card-head">
                  <h3>My Linked Patients ({filteredMyPatients.length})</h3>
                </div>
                <div className="table-wrap">
                  <table className="dash-table">
                    <thead>
                      <tr><th>Name</th><th>Email</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {filteredMyPatients.length === 0 ? (
                        <tr><td colSpan="3" className="empty-cell">No matching linked patients.</td></tr>
                      ) : (
                        filteredMyPatients.map((p) => (
                          <tr key={p.patientid}>
                            <td>{p.name}</td>
                            <td>{p.email}</td>
                            <td><button onClick={() => handleUnlinkPatient(p.patientid)} className="dash-btn danger">Unlink</button></td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'appointments' && (
          <section className="panel-split-grid">
            <div className="panel-card">
              <div className="panel-card-head"><h3>Schedule New Appointment</h3></div>
              <form onSubmit={handleCreateAppointment}>
                <div className="panel-form-grid">
                  <select className="panel-select" required value={apptForm.patientId} onChange={(e) => setApptForm({ ...apptForm, patientId: e.target.value })}>
                    <option value="">Select Linked Patient</option>
                    {myPatients.map((p) => <option key={p.patientid} value={p.patientid}>{p.name}</option>)}
                  </select>
                  <input type="date" className="panel-input" required value={apptForm.appointmentDate} onChange={(e) => setApptForm({ ...apptForm, appointmentDate: e.target.value })} />
                  <input type="text" className="panel-input" required placeholder="Time (e.g. 10:30 AM)" value={apptForm.appointmentTime} onChange={(e) => setApptForm({ ...apptForm, appointmentTime: e.target.value })} />
                  <input type="text" className="panel-input" placeholder="Reason for visit" value={apptForm.reason} onChange={(e) => setApptForm({ ...apptForm, reason: e.target.value })} />
                </div>
                <button type="submit" className="dash-btn primary-teal">Confirm Appointment</button>
              </form>
            </div>

            <div className="panel-card">
              <div className="panel-card-head"><h3>All Appointments ({appointments.length})</h3></div>
              <div className="table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr><th>Patient</th><th>Date / Time</th><th>Status</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {appointments.map((a) => (
                      <tr key={a.appointmentid}>
                        <td>{a.patientname}</td>
                        <td>{a.appointmentdate} • {a.appointmenttime}</td>
                        <td><span className={`status-badge ${a.status}`}>{a.status}</span></td>
                        <td className="action-cell">
                          {a.status === 'pending' && (
                            <button className="dash-btn primary-teal" onClick={() => handleAppointmentStatus(a.appointmentid, 'confirmed')}>Accept</button>
                          )}
                          {a.status !== 'completed' && a.status !== 'cancelled' && (
                            <button className="dash-btn outline-blue" onClick={() => handleAppointmentStatus(a.appointmentid, 'completed')}>Complete</button>
                          )}
                          {a.status !== 'cancelled' && (
                            <button className="dash-btn danger" onClick={() => handleAppointmentStatus(a.appointmentid, 'cancelled')}>Cancel</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'reports' && (
          <section className="panel-card">
            <div className="panel-card-head">
              <h3>Medical PDF Reports</h3>
              <form onSubmit={handlePdfUpload} className="pdf-upload-form">
                <input type="file" accept=".pdf" onChange={(e) => setPdfFile(e.target.files[0])} required ref={fileInputRef} className="pdf-file-input" />
                <button type="submit" disabled={!pdfFile || loading} className="dash-btn primary-teal">
                  {loading ? 'Uploading...' : 'Upload PDF'}
                </button>
              </form>
            </div>
            {pdfMessage && <div className="dash-alert success">{pdfMessage}</div>}
            <div className="table-wrap">
              <table className="dash-table">
                <thead><tr><th>PDF ID</th><th>Uploaded Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {pdfs.map((pdf) => (
                    <tr key={pdf.pdfid}>
                      <td>#{pdf.pdfid}</td>
                      <td>{new Date(pdf.uploaddate).toLocaleString()}</td>
                      <td className="action-cell">
                        <a href={pdf.filepath} target="_blank" rel="noreferrer" download className="dash-btn outline-blue">View / Download</a>
                        <button onClick={() => handleDeletePdf(pdf.pdfid)} className="dash-btn danger">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'prescriptions' && (
          <section className="panel-split-grid">
            <div className="panel-card">
              <div className="panel-card-head"><h3>Write Digital Prescription (Rx)</h3></div>
              <form onSubmit={handleCreatePrescription}>
                <div className="panel-form-grid">
                  <select className="panel-select" required value={rxForm.patientId} onChange={(e) => setRxForm({ ...rxForm, patientId: e.target.value })}>
                    <option value="">Select Linked Patient</option>
                    {myPatients.map((p) => <option key={p.patientid} value={p.patientid}>{p.name}</option>)}
                  </select>
                  <input type="text" className="panel-input" required placeholder="Diagnosis (e.g. Hypertension)" value={rxForm.diagnosis} onChange={(e) => setRxForm({ ...rxForm, diagnosis: e.target.value })} />
                  <input type="text" className="panel-input" required placeholder="Medicine Name" value={rxForm.medicineName} onChange={(e) => setRxForm({ ...rxForm, medicineName: e.target.value })} />
                  <input type="text" className="panel-input" required placeholder="Dosage (e.g. 5 mg)" value={rxForm.dosage} onChange={(e) => setRxForm({ ...rxForm, dosage: e.target.value })} />
                  <input type="text" className="panel-input" required placeholder="Frequency (e.g. Once daily)" value={rxForm.frequency} onChange={(e) => setRxForm({ ...rxForm, frequency: e.target.value })} />
                  <input type="text" className="panel-input" required placeholder="Duration (e.g. 30 days)" value={rxForm.duration} onChange={(e) => setRxForm({ ...rxForm, duration: e.target.value })} />
                </div>
                <input type="text" className="panel-input" style={{ marginBottom: '12px' }} placeholder="Doctor notes / instructions" value={rxForm.notes} onChange={(e) => setRxForm({ ...rxForm, notes: e.target.value })} />
                <button type="submit" className="dash-btn primary-teal">Save Prescription</button>
              </form>
            </div>

            <div className="panel-card">
              <div className="panel-card-head">
                <h3>Issued Prescriptions ({prescriptions.length})</h3>
                <button className="panel-view-btn" onClick={() => window.print()}>Print / PDF</button>
              </div>
              {prescriptions.map((rx) => (
                <div key={rx.prescriptionid} className="rx-card">
                  <div className="rx-card-header">
                    <div>
                      <strong>{rx.patientname}</strong> — {rx.diagnosis}
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Rx #{rx.prescriptionid} • {new Date(rx.createdat).toLocaleDateString()}</div>
                    </div>
                  </div>
                  {rx.notes && <div style={{ fontSize: '0.85rem', color: '#475569' }}>{rx.notes}</div>}
                  <div className="rx-meds-list">
                    {(rx.medicines || []).map((m, idx) => (
                      <div key={m.medicineid || idx} className="rx-med-row">
                        <strong>{m.medicinename} ({m.dosage})</strong>
                        <span>{m.frequency} • {m.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'vitals' && (
          <section className="panel-split-grid">
            <div className="panel-card">
              <div className="panel-card-head"><h3>Record Patient Vitals</h3></div>
              <form onSubmit={handleAddVitals}>
                <div className="panel-form-grid">
                  <select className="panel-select" required value={vitalForm.patientId} onChange={(e) => setVitalForm({ ...vitalForm, patientId: e.target.value })}>
                    <option value="">Select Linked Patient</option>
                    {myPatients.map((p) => <option key={p.patientid} value={p.patientid}>{p.name}</option>)}
                  </select>
                  <input type="text" className="panel-input" placeholder="Blood Pressure (e.g. 120/80 mmHg)" value={vitalForm.bloodPressure} onChange={(e) => setVitalForm({ ...vitalForm, bloodPressure: e.target.value })} />
                  <input type="text" className="panel-input" placeholder="Blood Sugar (e.g. 95 mg/dL)" value={vitalForm.bloodSugar} onChange={(e) => setVitalForm({ ...vitalForm, bloodSugar: e.target.value })} />
                  <input type="number" className="panel-input" placeholder="Heart Rate (bpm)" value={vitalForm.heartRate} onChange={(e) => setVitalForm({ ...vitalForm, heartRate: e.target.value })} />
                  <input type="number" step="0.1" className="panel-input" placeholder="Weight (kg)" value={vitalForm.weightKg} onChange={(e) => setVitalForm({ ...vitalForm, weightKg: e.target.value })} />
                </div>
                <button type="submit" className="dash-btn primary-teal">Save Vitals</button>
              </form>
            </div>

            <div className="panel-card">
              <div className="panel-card-head"><h3>Vitals History ({vitals.length})</h3></div>
              <div className="table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr><th>Patient</th><th>BP</th><th>Sugar</th><th>HR</th><th>Weight</th></tr>
                  </thead>
                  <tbody>
                    {vitals.map((v) => (
                      <tr key={v.vitalid}>
                        <td>{v.patientname}</td>
                        <td>{v.bloodpressure || '—'}</td>
                        <td>{v.bloodsugar || '—'}</td>
                        <td>{v.heartrate ? `${v.heartrate} bpm` : '—'}</td>
                        <td>{v.weightkg ? `${v.weightkg} kg` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'settings' && (
          <ProfileSettings
            role="doctor"
            profile={doctor}
            onSave={handleUpdateProfile}
            saving={loading}
          />
        )}
      </main>

      <PortalChatbot
        role="doctor"
        userName={doctor?.name}
        context={{
          myPatients,
          availablePatients,
          appointments,
          prescriptions,
          pdfs,
          vitals,
        }}
        actions={{
          switchTab,
          linkPatient: handleLinkPatient,
          unlinkPatient: handleUnlinkPatient,
          confirmPendingAppointments: async () => {
            const pending = appointments.filter((a) => a.status === 'pending');
            for (const a of pending) {
              await handleAppointmentStatus(a.appointmentid, 'confirmed');
            }
            return pending.length;
          },
        }}
      />
    </div>
  );
};

export default DoctorDetails;
