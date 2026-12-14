import { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import '../css/Chatbot.css';

const SUGGESTIONS_BY_ROLE = {
  doctor: [
    'Total patients',
    'Confirm pending appointments',
    'Link patient Rohan Mehta',
    'Open Write Rx',
  ],
  patient: [
    'Book appointment with Dr. Aarav Sharma',
    'My linked doctors',
    'My prescriptions',
    'Latest vitals',
  ],
  admin: [
    'Total patients',
    'Approve Dr. Kabir Malhotra',
    'Pending verifications',
    'Recent audit logs',
  ],
};

const hasAny = (text, terms) => terms.some((t) => text.includes(t));

const PATIENT_TERMS = ['patient', 'paitent', 'paitemt', 'patint', 'paient', 'pateint', 'roster'];
const DOCTOR_TERMS = ['doctor', 'docter', 'dr', 'specialist', 'care team', 'physician'];
const APPT_TERMS = ['appointment', 'apointment', 'apointments', 'booking', 'schedule', 'visit', 'consult'];
const RX_TERMS = ['prescription', 'prescriptions', 'rx', 'medicine', 'medicines', 'med', 'drug', 'dosage'];
const VITAL_TERMS = ['vital', 'vitals', 'bp', 'blood pressure', 'sugar', 'heart', 'weight', 'bpm'];
const PDF_TERMS = ['pdf', 'report', 'reports', 'file', 'document', 'upload'];
const AUDIT_TERMS = ['audit', 'log', 'logs', 'activity', 'security', 'event'];
const VERIFY_TERMS = ['pending', 'verif', 'approve', 'reject', 'queue'];
const OVERVIEW_TERMS = ['overview', 'stat', 'summary', 'dashboard', 'all', 'total', 'count', 'how many'];

const getTomorrowDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
};

const FEMALE_VOICE_HINTS = [
  'neerja',
  'aria',
  'jenny',
  'zira',
  'heera',
  'samantha',
  'google uk english female',
  'google us english',
  'female',
  'emma',
  'ava',
  'victoria',
  'karen',
  'veena',
];

const MALE_VOICE_HINTS = ['david', 'mark', 'ravi', 'prabhat', 'guy', 'george', 'daniel', 'male'];

const pickClearFemaleVoice = (voices) => {
  if (!voices || voices.length === 0) return null;
  const englishVoices = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  for (const hint of FEMALE_VOICE_HINTS) {
    const match = pool.find((v) => {
      const name = v.name.toLowerCase();
      return name.includes(hint) && !MALE_VOICE_HINTS.some((m) => name.includes(m));
    });
    if (match) return match;
  }

  return pool.find((v) => !MALE_VOICE_HINTS.some((m) => v.name.toLowerCase().includes(m))) || pool[0];
};

const PortalChatbot = ({ role, userName, context = {}, actions = {} }) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [listening, setListening] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: `Hi ${userName || 'there'}! I am your MedPortal Voice & Chat Assistant (${role}). Tap 🎤 to speak or type to ask questions & run actions!`,
    },
  ]);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      const female = pickClearFemaleVoice(voices);
      if (female) setSelectedVoice(female);
    };
    updateVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoices);
    };
  }, []);

  useEffect(() => {
    if (open && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const speakText = (text) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const clean = text.replace(/(?:•|🎤|🔊|🔇|🎙️)/gu, '').replace(/\s+/g, ' ').trim();
      const utterance = new SpeechSynthesisUtterance(clean);
      const voice = selectedVoice || pickClearFemaleVoice(window.speechSynthesis.getVoices());
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = 'en-IN';
      }
      utterance.pitch = 1.12;
      utterance.rate = 0.98;
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore TTS errors in unsupported environments
    }
  };

  const buildReply = async (rawText) => {
    const q = rawText.toLowerCase().trim();

    if (role === 'patient') {
      const doctors = context.doctors || [];
      const appointments = context.appointments || [];
      const prescriptions = context.prescriptions || [];
      const pdfs = context.pdfs || [];
      const vitals = context.vitals || [];

      // Voice/text action: Book appointment with available linked doctor
      if ((q.includes('book') || q.includes('schedule')) && hasAny(q, APPT_TERMS)) {
        if (doctors.length === 0) {
          return 'No doctors are currently linked to your profile. Please ask your doctor to link your account first.';
        }
        const matchedDoc =
          doctors.find((d) => {
            const cleanName = d.name.toLowerCase().replace(/^dr\.\s*/, '');
            return q.includes(cleanName) || cleanName.split(' ').some((part) => part.length > 2 && q.includes(part));
          }) || doctors[0];

        if (actions.bookAppointment) {
          const date = getTomorrowDate();
          const time = q.includes('evening') ? '05:00 PM' : q.includes('afternoon') ? '02:30 PM' : '11:00 AM';
          await actions.bookAppointment({
            doctorId: matchedDoc.doctorid || matchedDoc.email,
            doctor: matchedDoc,
            appointmentDate: date,
            appointmentTime: time,
            reason: 'Booked via Voice AI Assistant',
          });
          return `Appointment requested with ${matchedDoc.name} (${matchedDoc.specialty}) for ${date} at ${time}. Status: pending.`;
        }
      }

      if (q.startsWith('open ') && actions.switchTab) {
        if (q.includes('appointment')) { actions.switchTab('appointments'); return 'Opened Appointments tab.'; }
        if (q.includes('prescription') || q.includes('rx')) { actions.switchTab('prescriptions'); return 'Opened Prescriptions tab.'; }
        if (q.includes('vital')) { actions.switchTab('vitals'); return 'Opened Health Vitals tab.'; }
        if (q.includes('report') || q.includes('pdf')) { actions.switchTab('reports'); return 'Opened Medical Reports tab.'; }
        if (q.includes('doctor') || q.includes('care')) { actions.switchTab('doctors'); return 'Opened Care Team tab.'; }
      }

      if (hasAny(q, DOCTOR_TERMS)) {
        const list = doctors.map((d) => `${d.name} (${d.specialty})`).join('\n• ');
        return `Available / Linked Doctors (${doctors.length})${list ? `:\n• ${list}` : '.'}\nSay "Book appointment with Dr. ${doctors[0]?.name?.replace(/^Dr\.\s*/i, '') || 'Aarav'}" to book!`;
      }
      if (hasAny(q, APPT_TERMS)) {
        const list = appointments
          .slice(0, 3)
          .map((a) => `${a.doctorname} (${a.appointmentdate} ${a.appointmenttime} - ${a.status})`)
          .join('\n• ');
        return `Your Appointments (${appointments.length})${list ? `:\n• ${list}` : '.'}`;
      }
      if (hasAny(q, RX_TERMS)) {
        const list = prescriptions
          .slice(0, 3)
          .map((rx) => {
            const meds = (rx.medicines || []).map((m) => `${m.medicinename} ${m.dosage}`).join(', ');
            return `Rx #${rx.prescriptionid} (${rx.diagnosis}): ${meds || 'See details'}`;
          })
          .join('\n• ');
        return `Your Prescriptions (${prescriptions.length})${list ? `:\n• ${list}` : '.'}`;
      }
      if (hasAny(q, VITAL_TERMS)) {
        const latest = vitals[0];
        if (!latest) return 'No vitals have been recorded yet.';
        return `Latest Vitals (${vitals.length} total):\n• BP: ${latest.bloodpressure || '—'}\n• Blood Sugar: ${latest.bloodsugar || '—'}\n• Heart Rate: ${latest.heartrate || '—'} bpm\n• Weight: ${latest.weightkg || '—'} kg`;
      }
      if (hasAny(q, PDF_TERMS)) {
        return `Shared Medical PDFs (${pdfs.length}). Open "Medical Reports" in the sidebar to view or download them.`;
      }
      if (hasAny(q, OVERVIEW_TERMS)) {
        return `Patient Summary:\n• Linked Doctors: ${doctors.length}\n• Appointments: ${appointments.length}\n• Prescriptions: ${prescriptions.length}\n• Medical PDFs: ${pdfs.length}\n• Vitals Records: ${vitals.length}`;
      }
      return 'You can say "Book appointment with Dr. Aarav Sharma", or ask about linked doctors, prescriptions, vitals, or PDFs.';
    }

    if (role === 'doctor') {
      const myPatients = context.myPatients || [];
      const availablePatients = context.availablePatients || [];
      const appointments = context.appointments || [];
      const prescriptions = context.prescriptions || [];
      const pdfs = context.pdfs || [];
      const vitals = context.vitals || [];

      // Voice/text action: Link patient
      if (q.includes('link') && !q.includes('unlink') && actions.linkPatient) {
        const matched = availablePatients.find((p) =>
          p.name.toLowerCase().split(' ').some((part) => part.length > 2 && q.includes(part)),
        );
        if (matched) {
          await actions.linkPatient(matched.patientid);
          return `Linked ${matched.name} to your care roster.`;
        }
        return availablePatients.length
          ? `Which available patient should I link? Available: ${availablePatients.map((p) => p.name).join(', ')}.`
          : 'All patients are already linked to your roster.';
      }

      // Voice/text action: Unlink patient
      if (q.includes('unlink') && actions.unlinkPatient) {
        const matched = myPatients.find((p) =>
          p.name.toLowerCase().split(' ').some((part) => part.length > 2 && q.includes(part)),
        );
        if (matched) {
          await actions.unlinkPatient(matched.patientid);
          return `Unlinked ${matched.name} from your care roster.`;
        }
      }

      // Voice/text action: Confirm pending appointments
      if (q.includes('confirm') && hasAny(q, APPT_TERMS) && actions.confirmPendingAppointments) {
        const count = await actions.confirmPendingAppointments();
        return count > 0
          ? `Confirmed ${count} pending appointment(s).`
          : 'There are no pending appointments to confirm.';
      }

      // Voice/text navigation
      if (q.startsWith('open ') && actions.switchTab) {
        if (q.includes('rx') || q.includes('prescription')) { actions.switchTab('prescriptions'); return 'Opened Write Rx tab.'; }
        if (q.includes('appointment')) { actions.switchTab('appointments'); return 'Opened Appointments tab.'; }
        if (q.includes('patient')) { actions.switchTab('patients'); return 'Opened Patients tab.'; }
        if (q.includes('report') || q.includes('pdf')) { actions.switchTab('reports'); return 'Opened Reports (PDFs) tab.'; }
        if (q.includes('vital')) { actions.switchTab('vitals'); return 'Opened Vitals Monitor tab.'; }
      }

      if (hasAny(q, PATIENT_TERMS)) {
        const linkedNames = myPatients.map((p) => p.name).join(', ') || 'None';
        const availNames = availablePatients.map((p) => p.name).join(', ') || 'None';
        return `Total Patients: ${myPatients.length + availablePatients.length}\n• Linked Patients (${myPatients.length}): ${linkedNames}\n• Available Patients (${availablePatients.length}): ${availNames}`;
      }
      if (hasAny(q, APPT_TERMS)) {
        const pending = appointments.filter((a) => a.status === 'pending').length;
        const confirmed = appointments.filter((a) => a.status === 'confirmed').length;
        const list = appointments
          .slice(0, 3)
          .map((a) => `${a.patientname} (${a.appointmentdate} ${a.appointmenttime} - ${a.status})`)
          .join('\n• ');
        return `Appointments (${appointments.length} total: ${confirmed} confirmed, ${pending} pending)${
          list ? `:\n• ${list}` : '.'
        }`;
      }
      if (hasAny(q, RX_TERMS)) {
        const list = prescriptions
          .slice(0, 3)
          .map((rx) => `Rx #${rx.prescriptionid}: ${rx.patientname} — ${rx.diagnosis}`)
          .join('\n• ');
        return `Prescriptions Issued (${prescriptions.length})${list ? `:\n• ${list}` : '.'}`;
      }
      if (hasAny(q, PDF_TERMS)) {
        return `Medical PDFs (${pdfs.length} uploaded). Open "Reports (PDFs)" in the sidebar to upload, download, or delete PDFs.`;
      }
      if (hasAny(q, VITAL_TERMS)) {
        const list = vitals
          .slice(0, 3)
          .map((v) => `${v.patientname}: BP ${v.bloodpressure || '—'}, Sugar ${v.bloodsugar || '—'}, HR ${v.heartrate || '—'} bpm`)
          .join('\n• ');
        return `Recorded Vitals (${vitals.length})${list ? `:\n• ${list}` : '.'}`;
      }
      if (hasAny(q, OVERVIEW_TERMS)) {
        return `Doctor Summary:\n• Linked Patients: ${myPatients.length}\n• Available Patients: ${availablePatients.length}\n• Appointments: ${appointments.length}\n• Prescriptions: ${prescriptions.length}\n• PDFs: ${pdfs.length}\n• Vitals: ${vitals.length}`;
      }
      return 'Try saying "Link patient Rohan Mehta", "Confirm pending appointments", "Open Write Rx", or ask about patients, appointments, Rx, PDFs, or vitals.';
    }

    // Admin role
    const stats = context.stats || {};
    const doctors = context.doctors || [];
    const auditLogs = context.auditLogs || [];
    const pendingDocs = doctors.filter((d) => d.status === 'pending');
    const approvedDocs = doctors.filter((d) => d.status === 'approved');

    // Voice/text action: Approve / Reject doctor
    if ((q.includes('approve') || q.includes('reject')) && actions.verifyDoctor) {
      const targetStatus = q.includes('reject') ? 'rejected' : 'approved';
      const matched =
        doctors.find((d) => {
          const clean = d.name.toLowerCase().replace(/^dr\.\s*/, '');
          return clean.split(' ').some((part) => part.length > 2 && q.includes(part));
        }) || (targetStatus === 'approved' ? pendingDocs[0] : null);

      if (matched) {
        await actions.verifyDoctor(matched.doctorid, targetStatus);
        return `${matched.name} has been ${targetStatus} and logged to Audit Logs.`;
      }
      return 'No matching doctor found to update.';
    }

    if (q.startsWith('open ') && actions.switchTab) {
      if (q.includes('patient')) { actions.switchTab('patients'); return 'Opened Patients tab.'; }
      if (q.includes('appointment')) { actions.switchTab('appointments'); return 'Opened Appointments tab.'; }
      if (q.includes('audit') || q.includes('log')) { actions.switchTab('audit'); return 'Opened Audit Logs tab.'; }
      if (q.includes('verif')) { actions.switchTab('verification'); return 'Opened Doctor Verification tab.'; }
    }

    if (hasAny(q, PATIENT_TERMS)) {
      return `Total Patients in database: ${stats.totalPatients ?? 0} registered patients.`;
    }
    if (hasAny(q, VERIFY_TERMS)) {
      const names = pendingDocs.map((d) => `${d.name} (${d.specialty})`).join(', ') || 'None';
      return `Pending Doctor Verifications (${pendingDocs.length}): ${names}\nApproved Doctors: ${approvedDocs.length}.`;
    }
    if (hasAny(q, DOCTOR_TERMS)) {
      const list = doctors.map((d) => `${d.name} (${d.specialty} — ${d.status})`).join('\n• ');
      return `Total Doctors: ${stats.totalDoctors ?? doctors.length} (${approvedDocs.length} approved, ${pendingDocs.length} pending)${
        list ? `:\n• ${list}` : '.'
      }`;
    }
    if (hasAny(q, APPT_TERMS)) {
      return `Total Appointments in database: ${stats.totalAppointments ?? 0}.`;
    }
    if (hasAny(q, RX_TERMS)) {
      return `Total Digital Prescriptions in database: ${stats.totalPrescriptions ?? 0}.`;
    }
    if (hasAny(q, AUDIT_TERMS)) {
      const list = auditLogs
        .slice(0, 3)
        .map((l) => `${l.action}: ${l.details}`)
        .join('\n• ');
      return `Security Audit Logs (${auditLogs.length} events)${list ? `:\n• ${list}` : '.'}`;
    }
    if (hasAny(q, OVERVIEW_TERMS)) {
      return `Platform Overview:\n• Total Doctors: ${stats.totalDoctors ?? doctors.length}\n• Total Patients: ${stats.totalPatients ?? 0}\n• Appointments: ${stats.totalAppointments ?? 0}\n• Prescriptions: ${stats.totalPrescriptions ?? 0}\n• Pending Verifications: ${pendingDocs.length}\n• Audit Logs: ${auditLogs.length}`;
    }
    return 'Try saying "Approve Dr. Kabir Malhotra", "Total patients", "Pending verifications", or "Recent audit logs".';
  };

  const handleSend = async (textToSend, forceSpeak = false) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed) return;

    setMessages((prev) => [...prev, { sender: 'user', text: trimmed }]);
    if (textToSend === undefined) {
      setInput('');
    }

    const reply = await buildReply(trimmed);
    setMessages((prev) => [...prev, { sender: 'bot', text: reply }]);
    if (forceSpeak || voiceEnabled) {
      speakText(reply);
    }
  };

  const handleToggleMic = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: 'Voice recognition is not supported in this browser. Please use Chrome/Edge or type your command below.',
        },
      ]);
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Could not hear clearly. Please try speaking again or type your message.' },
      ]);
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        handleSend(transcript, true);
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSend();
  };

  const suggestions = SUGGESTIONS_BY_ROLE[role] || [];

  return (
    <div className="chatbot-root">
      {open && (
        <div className="chatbot-window" role="dialog" aria-label="MedPortal Voice Assistant">
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <strong>MedPortal Voice AI</strong>
              <span>{role.charAt(0).toUpperCase() + role.slice(1)} Assistant</span>
            </div>
            <div className="chatbot-header-actions">
              <button
                type="button"
                className={`chatbot-voice-toggle ${voiceEnabled ? 'active' : ''}`}
                onClick={() => {
                  if (voiceEnabled && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                  setVoiceEnabled((v) => !v);
                }}
                title="Toggle voice replies"
              >
                {voiceEnabled ? '🔊 Voice' : '🔇 Muted'}
              </button>
              <button
                type="button"
                className="chatbot-close-btn"
                aria-label="Close chatbot"
                onClick={() => setOpen(false)}
              >
                ✕
              </button>
            </div>
          </div>

          <div className="chatbot-disclaimer">
            Voice &amp; text assistant — tap 🎤 to speak commands or ask questions.
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble ${msg.sender}`}>
                {msg.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-suggestions">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="chatbot-chip"
                onClick={() => handleSend(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <form className="chatbot-input-row" onSubmit={handleSubmit}>
            <button
              type="button"
              onClick={handleToggleMic}
              className={`chatbot-mic-btn ${listening ? 'listening' : ''}`}
              aria-label={listening ? 'Stop voice input' : 'Start voice input'}
              title={listening ? 'Listening...' : 'Speak command'}
            >
              {listening ? '⏹' : '🎤'}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? 'Listening...' : 'Speak or type a command...'}
              aria-label="Chatbot message"
              className="chatbot-input"
            />
            <button type="submit" className="chatbot-send-btn">
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="chatbot-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        <span>{open ? '✕ Close' : '🎙️ Voice AI'}</span>
      </button>
    </div>
  );
};

PortalChatbot.propTypes = {
  role: PropTypes.string.isRequired,
  userName: PropTypes.string,
  context: PropTypes.object,
  actions: PropTypes.object,
};

export default PortalChatbot;
