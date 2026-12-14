import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  API_BASE_URL,
  DEMO_PATIENT_DATA,
  isDemoPatientToken,
  loadDemoState,
  saveDemoState,
} from '../utils/api';
import '../css/Patient/PatientDetails.css';
import '../css/Panel.css';
import PortalChatbot from '../components/PortalChatbot';
import ProfileSettings from '../components/ProfileSettings';

const PatientDetails = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [patient, setPatient] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [pdfs, setPdfs] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [doctorSearch, setDoctorSearch] = useState('');
  const [apptForm, setApptForm] = useState({ doctorId: '', appointmentDate: '', appointmentTime: '11:00 AM', reason: '' });
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [isDemo, setIsDemo] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/patient/login');
      return;
    }

    if (isDemoPatientToken(token)) {
      const saved = loadDemoState('medportal_demo_patient_v1', DEMO_PATIENT_DATA);
      setIsDemo(true);
      setPatient(saved.patient);
      setDoctors(saved.doctors);
      setPdfs(saved.pdfs);
      setAppointments(saved.appointments);
      setPrescriptions(saved.prescriptions);
      setVitals(saved.vitals);
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };
    const fetchAll = async () => {
      try {
        const [detailsRes, pdfsRes, apptRes, rxRes, vitRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/patient/doctor-details`, { headers }),
          axios.get(`${API_BASE_URL}/patient/pdfs`, { headers }).catch(() => ({ data: { pdfs: [] } })),
          axios.get(`${API_BASE_URL}/patient/appointments`, { headers }).catch(() => ({ data: { appointments: [] } })),
          axios.get(`${API_BASE_URL}/patient/prescriptions`, { headers }).catch(() => ({ data: { prescriptions: [] } })),
          axios.get(`${API_BASE_URL}/patient/vitals`, { headers }).catch(() => ({ data: { vitals: [] } })),
        ]);
        setPatient(detailsRes.data.patient);
        setDoctors(detailsRes.data.doctors || []);
        setPdfs(pdfsRes.data.pdfs || []);
        setAppointments(apptRes.data.appointments || []);
        setPrescriptions(rxRes.data.prescriptions || []);
        setVitals(vitRes.data.vitals || []);
      } catch {
        setError('Error fetching patient details. Please sign in again.');
      }
    };
    fetchAll();
  }, [navigate]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  useEffect(() => {
    if (!isDemo || !patient) return;
    saveDemoState('medportal_demo_patient_v1', {
      patient,
      doctors,
      pdfs,
      appointments,
      prescriptions,
      vitals,
    });
  }, [isDemo, patient, doctors, pdfs, appointments, prescriptions, vitals]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const handleUpdateProfile = async (updatedForm) => {
    setError('');
    try {
      if (isDemo) {
        setPatient((prev) => [{ ...(prev?.[0] || {}), ...updatedForm }]);
      } else {
        const res = await axios.put(`${API_BASE_URL}/patient/profile`, updatedForm, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
        setPatient([res.data.patient]);
      }
      setStatusMsg('Patient profile updated successfully!');
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      setError(err.response?.data?.error || 'Error updating patient profile');
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    const doc = doctors.find((d) => String(d.doctorid || d.email) === String(apptForm.doctorId));
    if (!doc) return;

    try {
      if (!isDemo) {
        await axios.post(`${API_BASE_URL}/patient/appointments`, apptForm, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
      }
      const created = {
        appointmentid: Date.now(),
        doctorid: doc.doctorid,
        doctorname: doc.name,
        specialty: doc.specialty,
        appointmentdate: apptForm.appointmentDate,
        appointmenttime: apptForm.appointmentTime,
        reason: apptForm.reason,
        status: 'pending',
      };
      setAppointments((prev) => [created, ...prev]);
      setApptForm({ doctorId: '', appointmentDate: '', appointmentTime: '11:00 AM', reason: '' });
      setStatusMsg('Appointment request submitted!');
      setTimeout(() => setStatusMsg(''), 4000);
    } catch {
      setError('Error booking appointment');
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    try {
      if (!isDemo) {
        await axios.post(
          `${API_BASE_URL}/patient/appointments/cancel`,
          { appointmentId },
          { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } },
        );
      }
      setAppointments((prev) => prev.map((a) => (a.appointmentid === appointmentId ? { ...a, status: 'cancelled' } : a)));
    } catch {
      setError('Error cancelling appointment');
    }
  };

  const patientName = patient?.[0]?.name || 'Patient';
  const patientEmail = patient?.[0]?.email || '';
  const initials = patientName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  const query = doctorSearch.trim().toLowerCase();
  const filteredDoctors = doctors.filter(
    (d) =>
      d.name?.toLowerCase().includes(query) ||
      d.specialty?.toLowerCase().includes(query) ||
      d.email?.toLowerCase().includes(query),
  );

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
          <button className={`sidebar-item ${activeTab === 'doctors' ? 'active' : ''}`} onClick={() => switchTab('doctors')}>
            <span className="sidebar-item-left">Care Team</span>
            <span className="sidebar-badge blue">{doctors.length}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'appointments' ? 'active' : ''}`} onClick={() => switchTab('appointments')}>
            <span className="sidebar-item-left">Appointments</span>
            <span className="sidebar-badge amber">{appointments.length}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'prescriptions' ? 'active' : ''}`} onClick={() => switchTab('prescriptions')}>
            <span className="sidebar-item-left">Prescriptions</span>
            <span className="sidebar-badge green">{prescriptions.length}</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => switchTab('reports')}>
            <span className="sidebar-item-left">Medical Reports</span>
          </button>
          <button className={`sidebar-item ${activeTab === 'vitals' ? 'active' : ''}`} onClick={() => switchTab('vitals')}>
            <span className="sidebar-item-left">Health Vitals</span>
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
          <strong>Patient Panel</strong>
          <button className="panel-mobile-btn" onClick={() => setSidebarOpen((v) => !v)}>
            {sidebarOpen ? '✕' : '☰'}
          </button>
        </div>

        <section className="welcome-banner">
          <div className="welcome-left">
            <div className="welcome-avatar">
              {patient?.[0]?.profileImage || patient?.[0]?.profileimage ? (
                <img src={patient[0].profileImage || patient[0].profileimage} alt={patientName} />
              ) : (
                initials
              )}
            </div>
            <div className="welcome-text">
              <h1>Welcome, {patientName}</h1>
              <p>{patientEmail} {isDemo ? '• Demo Session' : ''}</p>
            </div>
          </div>
          <div className="welcome-meta">
            <span className="welcome-pill">Account: Active</span>
            <span className="welcome-pill">{doctors.length} Linked Doctors</span>
          </div>
        </section>

        {error && <div className="patient-alert error">{error}</div>}
        {statusMsg && <div className="dash-alert success">{statusMsg}</div>}

        {activeTab === 'dashboard' && (
          <>
            <section className="feature-summary-grid">
              <div className="summary-card" onClick={() => switchTab('doctors')}>
                <div className="summary-icon blue">DR</div>
                <h3>Linked Care Team</h3>
                <p>View specialists and doctors connected to your profile.</p>
                <div className="summary-pills"><span className="mini-pill blue">{doctors.length} Doctors</span></div>
              </div>
              <div className="summary-card" onClick={() => switchTab('appointments')}>
                <div className="summary-icon green">AP</div>
                <h3>Appointments</h3>
                <p>Book consultations or track upcoming doctor visits.</p>
                <div className="summary-pills"><span className="mini-pill amber">{appointments.length} Booked</span></div>
              </div>
              <div className="summary-card" onClick={() => switchTab('prescriptions')}>
                <div className="summary-icon teal">Rx</div>
                <h3>Prescriptions</h3>
                <p>Review digital prescriptions and medicine schedules.</p>
                <div className="summary-pills"><span className="mini-pill teal">{prescriptions.length} Rx</span></div>
              </div>
              <div className="summary-card" onClick={() => switchTab('reports')}>
                <div className="summary-icon amber">PDF</div>
                <h3>Medical Reports</h3>
                <p>Download PDF reports uploaded by your doctors.</p>
                <div className="summary-pills"><span className="mini-pill green">{pdfs.length} Files</span></div>
              </div>
            </section>

            <section className="panel-split-grid">
              <div className="panel-card">
                <div className="panel-card-head">
                  <h3>My Linked Care Team ({filteredDoctors.length})</h3>
                  <input
                    type="search"
                    value={doctorSearch}
                    onChange={(e) => setDoctorSearch(e.target.value)}
                    placeholder="Filter by doctor name or specialty..."
                    aria-label="Filter linked doctors"
                    className="patient-search-input"
                  />
                </div>
                <div className="linked-doctors-grid">
                  {filteredDoctors.map((doc) => (
                    <article key={doc.email} className="linked-doctor-card">
                      <span className="doctor-specialty-badge">{doc.specialty}</span>
                      <h4>{doc.name}</h4>
                      <p>{doc.email}</p>
                    </article>
                  ))}
                </div>
              </div>

              <div className="panel-card">
                <div className="panel-card-head">
                  <h3>Medical PDFs from Linked Doctors</h3>
                  <button className="panel-view-btn" onClick={() => switchTab('reports')}>View All</button>
                </div>
                <div className="table-wrap">
                  <table className="patient-table">
                    <thead>
                      <tr><th>Doctor</th><th>Date</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {pdfs.map((pdf) => (
                        <tr key={pdf.pdfid}>
                          <td>{pdf.doctorname}</td>
                          <td>{new Date(pdf.uploaddate).toLocaleDateString()}</td>
                          <td>
                            <a href={pdf.filepath} target="_blank" rel="noreferrer" download className="patient-pdf-link">
                              View / Download
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'doctors' && (
          <section className="panel-card">
            <div className="panel-card-head">
              <h3>My Linked Care Team ({filteredDoctors.length})</h3>
              <input
                type="search"
                value={doctorSearch}
                onChange={(e) => setDoctorSearch(e.target.value)}
                placeholder="Filter by doctor name or specialty..."
                aria-label="Filter linked doctors"
                className="patient-search-input"
              />
            </div>
            <div className="linked-doctors-grid">
              {filteredDoctors.map((doc) => (
                <article key={doc.email} className="linked-doctor-card">
                  <span className="doctor-specialty-badge">{doc.specialty}</span>
                  <h4>{doc.name}</h4>
                  <p>{doc.email}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'appointments' && (
          <section className="panel-split-grid">
            <div className="panel-card">
              <div className="panel-card-head"><h3>Book an Appointment</h3></div>
              <form onSubmit={handleBookAppointment}>
                <div className="panel-form-grid">
                  <select className="panel-select" required value={apptForm.doctorId} onChange={(e) => setApptForm({ ...apptForm, doctorId: e.target.value })}>
                    <option value="">Select Linked Doctor</option>
                    {doctors.map((d) => <option key={d.email} value={d.doctorid || d.email}>{d.name} ({d.specialty})</option>)}
                  </select>
                  <input type="date" className="panel-input" required value={apptForm.appointmentDate} onChange={(e) => setApptForm({ ...apptForm, appointmentDate: e.target.value })} />
                  <input type="text" className="panel-input" required value={apptForm.appointmentTime} onChange={(e) => setApptForm({ ...apptForm, appointmentTime: e.target.value })} />
                  <input type="text" className="panel-input" placeholder="Reason for visit" value={apptForm.reason} onChange={(e) => setApptForm({ ...apptForm, reason: e.target.value })} />
                </div>
                <button type="submit" className="dash-btn primary-teal">Request Appointment</button>
              </form>
            </div>

            <div className="panel-card">
              <div className="panel-card-head"><h3>My Appointments ({appointments.length})</h3></div>
              <div className="table-wrap">
                <table className="patient-table">
                  <thead><tr><th>Doctor</th><th>Date &amp; Time</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {appointments.map((a) => (
                      <tr key={a.appointmentid}>
                        <td>{a.doctorname}</td>
                        <td>{a.appointmentdate} • {a.appointmenttime}</td>
                        <td><span className={`status-badge ${a.status}`}>{a.status}</span></td>
                        <td>
                          {a.status !== 'cancelled' && a.status !== 'completed' && (
                            <button className="dash-btn danger" onClick={() => handleCancelAppointment(a.appointmentid)}>Cancel</button>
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

        {activeTab === 'prescriptions' && (
          <section className="panel-card">
            <div className="panel-card-head">
              <h3>My Digital Prescriptions ({prescriptions.length})</h3>
              <button className="panel-view-btn" onClick={() => window.print()}>Print / Save PDF</button>
            </div>
            {prescriptions.map((rx) => (
              <div key={rx.prescriptionid} className="rx-card">
                <div className="rx-card-header">
                  <div>
                    <strong>{rx.doctorname}</strong> ({rx.specialty}) — <strong>{rx.diagnosis}</strong>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Rx #{rx.prescriptionid} • {new Date(rx.createdat).toLocaleDateString()}</div>
                  </div>
                </div>
                {rx.notes && <div style={{ fontSize: '0.86rem', color: '#475569' }}>{rx.notes}</div>}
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
          </section>
        )}

        {activeTab === 'reports' && (
          <section className="panel-card">
            <div className="panel-card-head"><h3>Medical PDFs from Linked Doctors</h3></div>
            <div className="table-wrap">
              <table className="patient-table">
                <thead><tr><th>PDF ID</th><th>Doctor</th><th>Specialty</th><th>Uploaded Date</th><th>Action</th></tr></thead>
                <tbody>
                  {pdfs.map((pdf) => (
                    <tr key={pdf.pdfid}>
                      <td>#{pdf.pdfid}</td>
                      <td>{pdf.doctorname}</td>
                      <td>{pdf.specialty}</td>
                      <td>{new Date(pdf.uploaddate).toLocaleString()}</td>
                      <td>
                        <a href={pdf.filepath} target="_blank" rel="noreferrer" download className="patient-pdf-link">
                          View / Download
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'vitals' && (
          <section className="panel-card">
            <div className="panel-card-head"><h3>My Health Vitals History ({vitals.length})</h3></div>
            <div className="table-wrap">
              <table className="patient-table">
                <thead><tr><th>Date</th><th>Blood Pressure</th><th>Blood Sugar</th><th>Heart Rate</th><th>Weight</th><th>Recorded By</th></tr></thead>
                <tbody>
                  {vitals.map((v) => (
                    <tr key={v.vitalid}>
                      <td>{new Date(v.recordedat).toLocaleDateString()}</td>
                      <td>{v.bloodpressure || '—'}</td>
                      <td>{v.bloodsugar || '—'}</td>
                      <td>{v.heartrate ? `${v.heartrate} bpm` : '—'}</td>
                      <td>{v.weightkg ? `${v.weightkg} kg` : '—'}</td>
                      <td>{v.doctorname || 'Clinic'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'settings' && (
          <ProfileSettings
            role="patient"
            profile={patient?.[0]}
            onSave={handleUpdateProfile}
            saving={false}
          />
        )}
      </main>

      <PortalChatbot
        role="patient"
        userName={patientName}
        context={{
          doctors,
          appointments,
          prescriptions,
          pdfs,
          vitals,
        }}
        actions={{
          switchTab,
          bookAppointment: async ({ doctorId, doctor, appointmentDate, appointmentTime, reason }) => {
            if (!isDemo) {
              await axios.post(
                `${API_BASE_URL}/patient/appointments`,
                { doctorId, appointmentDate, appointmentTime, reason },
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } },
              );
            }
            const created = {
              appointmentid: Date.now(),
              doctorid: doctorId,
              doctorname: doctor.name,
              specialty: doctor.specialty,
              appointmentdate: appointmentDate,
              appointmenttime: appointmentTime,
              reason,
              status: 'pending',
            };
            setAppointments((prev) => [created, ...prev]);
          },
        }}
      />
    </div>
  );
};

export default PatientDetails;
