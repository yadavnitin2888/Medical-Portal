export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'https://medical-portal-l7pr.onrender.com';

export const DEMO_CREDENTIALS = {
  doctor: {
    email: 'doctor.demo@medportal.com',
    password: 'Doctor@1234',
    name: 'Dr. Aarav Sharma',
    specialty: 'Cardiology & Internal Medicine',
  },
  patient: {
    email: 'patient.demo@medportal.com',
    password: 'Patient@1234',
    name: 'Neha Verma',
  },
  admin: {
    email: 'admin.demo@medportal.com',
    password: 'Admin@1234',
    name: 'Super Admin',
  },
};

export const DEMO_DOCTOR_DATA = {
  doctor: {
    name: 'Dr. Aarav Sharma',
    email: 'doctor.demo@medportal.com',
    specialty: 'Cardiology & Internal Medicine',
    hospital: 'City General Hospital',
    phone: '+91 98765 43210',
    address: 'Sector 18, Gurugram, Haryana',
    profileImage: '',
    bio: 'Senior Cardiologist with 10+ years of clinical experience.',
  },
  availablePatients: [
    { patientid: 103, name: 'Rohan Mehta', email: 'rohan.mehta@example.com' },
    { patientid: 104, name: 'Priya Nair', email: 'priya.nair@example.com' },
    { patientid: 105, name: 'Kabir Singh', email: 'kabir.singh@example.com' },
  ],
  myPatients: [
    { patientid: 101, name: 'Neha Verma', email: 'patient.demo@medportal.com', lastVisit: '2026-12-08', status: 'Active' },
    { patientid: 102, name: 'Vikram Patel', email: 'vikram.patel@example.com', lastVisit: '2026-12-05', status: 'Follow-up' },
  ],
  pdfs: [
    {
      pdfid: 201,
      filepath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaddate: '2026-12-01T09:30:00Z',
    },
    {
      pdfid: 202,
      filepath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaddate: '2026-12-08T14:15:00Z',
    },
  ],
  appointments: [
    {
      appointmentid: 301,
      patientid: 101,
      patientname: 'Neha Verma',
      patientemail: 'patient.demo@medportal.com',
      appointmentdate: '2026-12-12',
      appointmenttime: '10:30 AM',
      reason: 'Cardiac follow-up & ECG review',
      status: 'confirmed',
    },
    {
      appointmentid: 302,
      patientid: 102,
      patientname: 'Vikram Patel',
      patientemail: 'vikram.patel@example.com',
      appointmentdate: '2026-12-13',
      appointmenttime: '02:00 PM',
      reason: 'Blood pressure medication check',
      status: 'pending',
    },
  ],
  prescriptions: [
    {
      prescriptionid: 401,
      patientid: 101,
      patientname: 'Neha Verma',
      diagnosis: 'Mild Hypertension',
      notes: 'Monitor BP every morning and reduce sodium intake.',
      createdat: '2026-12-08T11:00:00Z',
      medicines: [
        { medicineid: 1, medicinename: 'Amlodipine', dosage: '5 mg', frequency: 'Once daily', duration: '30 days' },
        { medicineid: 2, medicinename: 'Atorvastatin', dosage: '10 mg', frequency: 'At bedtime', duration: '30 days' },
      ],
    },
  ],
  vitals: [
    {
      vitalid: 501,
      patientid: 101,
      patientname: 'Neha Verma',
      bloodpressure: '124/80 mmHg',
      bloodsugar: '98 mg/dL',
      heartrate: 74,
      weightkg: 62.5,
      recordedat: '2026-12-08T10:15:00Z',
    },
    {
      vitalid: 502,
      patientid: 102,
      patientname: 'Vikram Patel',
      bloodpressure: '136/86 mmHg',
      bloodsugar: '112 mg/dL',
      heartrate: 80,
      weightkg: 76.0,
      recordedat: '2026-12-05T16:40:00Z',
    },
  ],
};

export const DEMO_PATIENT_DATA = {
  patient: [
    {
      name: 'Neha Verma',
      email: 'patient.demo@medportal.com',
      phone: '+91 98111 22334',
      address: 'Indiranagar, Bengaluru',
      bloodGroup: 'O+',
      emergencyContact: 'Rahul Verma (+91 98111 99887)',
      profileImage: '',
    },
  ],
  doctors: [
    {
      doctorid: 1,
      name: 'Dr. Aarav Sharma',
      email: 'doctor.demo@medportal.com',
      specialty: 'Cardiology & Internal Medicine',
    },
    {
      doctorid: 2,
      name: 'Dr. Meera Krishnan',
      email: 'meera.krishnan@medportal.com',
      specialty: 'Endocrinology',
    },
  ],
  pdfs: [
    {
      pdfid: 201,
      filepath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaddate: '2026-12-01T09:30:00Z',
      doctorname: 'Dr. Aarav Sharma',
      specialty: 'Cardiology & Internal Medicine',
    },
    {
      pdfid: 202,
      filepath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaddate: '2026-12-08T14:15:00Z',
      doctorname: 'Dr. Meera Krishnan',
      specialty: 'Endocrinology',
    },
  ],
  appointments: [
    {
      appointmentid: 301,
      doctorid: 1,
      doctorname: 'Dr. Aarav Sharma',
      specialty: 'Cardiology & Internal Medicine',
      appointmentdate: '2026-12-12',
      appointmenttime: '10:30 AM',
      reason: 'Cardiac follow-up & ECG review',
      status: 'confirmed',
    },
  ],
  prescriptions: [
    {
      prescriptionid: 401,
      doctorname: 'Dr. Aarav Sharma',
      specialty: 'Cardiology & Internal Medicine',
      diagnosis: 'Mild Hypertension',
      notes: 'Monitor BP every morning and reduce sodium intake.',
      createdat: '2026-12-08T11:00:00Z',
      medicines: [
        { medicineid: 1, medicinename: 'Amlodipine', dosage: '5 mg', frequency: 'Once daily', duration: '30 days' },
        { medicineid: 2, medicinename: 'Atorvastatin', dosage: '10 mg', frequency: 'At bedtime', duration: '30 days' },
      ],
    },
  ],
  vitals: [
    {
      vitalid: 501,
      bloodpressure: '124/80 mmHg',
      bloodsugar: '98 mg/dL',
      heartrate: 74,
      weightkg: 62.5,
      recordedat: '2026-12-08T10:15:00Z',
      doctorname: 'Dr. Aarav Sharma',
    },
  ],
};

export const DEMO_ADMIN_DATA = {
  admin: {
    name: 'Super Admin',
    email: 'admin.demo@medportal.com',
    phone: '+91 99000 11223',
    address: 'MedPortal HQ, New Delhi',
    profileImage: '',
  },
  stats: {
    totalDoctors: 4,
    totalPatients: 5,
    totalAppointments: 3,
    totalPrescriptions: 6,
  },
  patients: [
    { patientid: 101, name: 'Neha Verma', email: 'patient.demo@medportal.com', phone: '+91 98111 22334', bloodgroup: 'O+' },
    { patientid: 102, name: 'Vikram Patel', email: 'vikram.patel@example.com', phone: '+91 98222 33445', bloodgroup: 'A+' },
    { patientid: 103, name: 'Rohan Mehta', email: 'rohan.mehta@example.com', phone: '+91 98333 44556', bloodgroup: 'B+' },
    { patientid: 104, name: 'Priya Nair', email: 'priya.nair@example.com', phone: '+91 98444 55667', bloodgroup: 'AB+' },
    { patientid: 105, name: 'Kabir Singh', email: 'kabir.singh@example.com', phone: '+91 98555 66778', bloodgroup: 'O-' },
  ],
  appointments: [
    { appointmentid: 301, doctorname: 'Dr. Aarav Sharma', patientname: 'Neha Verma', appointmentdate: '2026-12-12', appointmenttime: '10:30 AM', reason: 'Cardiac follow-up', status: 'confirmed' },
    { appointmentid: 302, doctorname: 'Dr. Aarav Sharma', patientname: 'Vikram Patel', appointmentdate: '2026-12-13', appointmenttime: '02:00 PM', reason: 'BP checkup', status: 'pending' },
    { appointmentid: 303, doctorname: 'Dr. Meera Krishnan', patientname: 'Priya Nair', appointmentdate: '2026-12-14', appointmenttime: '11:15 AM', reason: 'Thyroid review', status: 'completed' },
  ],
  doctors: [
    {
      doctorid: 1,
      name: 'Dr. Aarav Sharma',
      email: 'doctor.demo@medportal.com',
      specialty: 'Cardiology & Internal Medicine',
      status: 'approved',
      notes: 'Verified medical license #MCI-48291',
    },
    {
      doctorid: 2,
      name: 'Dr. Meera Krishnan',
      email: 'meera.krishnan@medportal.com',
      specialty: 'Endocrinology',
      status: 'approved',
      notes: 'Verified medical license #MCI-51022',
    },
    {
      doctorid: 3,
      name: 'Dr. Kabir Malhotra',
      email: 'kabir.malhotra@medportal.com',
      specialty: 'Orthopedics',
      status: 'pending',
      notes: 'Awaiting license review',
    },
  ],
  auditLogs: [
    {
      logid: 1,
      actorrole: 'admin',
      actorid: 1,
      action: 'DOCTOR_VERIFICATION',
      details: 'Doctor #1 (Dr. Aarav Sharma) marked as approved',
      createdat: '2026-12-10T09:15:00Z',
    },
    {
      logid: 2,
      actorrole: 'doctor',
      actorid: 1,
      action: 'PRESCRIPTION_CREATED',
      details: 'Created Rx #401 for Patient #101 (Neha Verma)',
      createdat: '2026-12-08T11:00:00Z',
    },
  ],
};

export const isDemoDoctorToken = (token) => token === 'demo-doctor-token';
export const isDemoPatientToken = (token) => token === 'demo-patient-token';
export const isDemoAdminToken = (token) => token === 'demo-admin-token';

export const loadDemoState = (storageKey, fallback) => {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
};

export const saveDemoState = (storageKey, data) => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
};
