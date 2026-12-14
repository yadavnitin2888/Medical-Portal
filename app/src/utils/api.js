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
    bio: 'Senior Cardiologist with 12+ years of clinical experience in preventive cardiology and hypertension.',
  },
  availablePatients: [
    { patientid: 103, name: 'Rohan Mehta', email: 'rohan.mehta@example.com' },
    { patientid: 104, name: 'Priya Nair', email: 'priya.nair@example.com' },
    { patientid: 105, name: 'Kabir Singh', email: 'kabir.singh@example.com' },
    { patientid: 109, name: 'Devika Joshi', email: 'devika.joshi@example.com' },
  ],
  myPatients: [
    { patientid: 101, name: 'Neha Verma', email: 'patient.demo@medportal.com', lastVisit: '2026-12-08', status: 'Active' },
    { patientid: 102, name: 'Vikram Patel', email: 'vikram.patel@example.com', lastVisit: '2026-12-05', status: 'Follow-up' },
    { patientid: 106, name: 'Ananya Deshmukh', email: 'ananya.deshmukh@example.com', lastVisit: '2026-12-10', status: 'Active' },
    { patientid: 107, name: 'Siddharth Rao', email: 'siddharth.rao@example.com', lastVisit: '2026-12-04', status: 'Monitoring' },
    { patientid: 108, name: 'Ishita Kapoor', email: 'ishita.kapoor@example.com', lastVisit: '2026-12-02', status: 'Active' },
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
      uploaddate: '2026-12-04T11:20:00Z',
    },
    {
      pdfid: 203,
      filepath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaddate: '2026-12-06T16:45:00Z',
    },
    {
      pdfid: 204,
      filepath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaddate: '2026-12-08T14:15:00Z',
    },
    {
      pdfid: 205,
      filepath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaddate: '2026-12-10T10:05:00Z',
    },
  ],
  appointments: [
    {
      appointmentid: 301,
      patientid: 101,
      patientname: 'Neha Verma',
      patientemail: 'patient.demo@medportal.com',
      appointmentdate: '2026-12-15',
      appointmenttime: '10:30 AM',
      reason: 'Cardiac follow-up & ECG review',
      status: 'confirmed',
    },
    {
      appointmentid: 302,
      patientid: 102,
      patientname: 'Vikram Patel',
      patientemail: 'vikram.patel@example.com',
      appointmentdate: '2026-12-15',
      appointmenttime: '02:00 PM',
      reason: 'Blood pressure medication check',
      status: 'pending',
    },
    {
      appointmentid: 303,
      patientid: 106,
      patientname: 'Ananya Deshmukh',
      patientemail: 'ananya.deshmukh@example.com',
      appointmentdate: '2026-12-16',
      appointmenttime: '11:15 AM',
      reason: 'Lipid profile & cholesterol consultation',
      status: 'confirmed',
    },
    {
      appointmentid: 304,
      patientid: 107,
      patientname: 'Siddharth Rao',
      patientemail: 'siddharth.rao@example.com',
      appointmentdate: '2026-12-17',
      appointmenttime: '04:30 PM',
      reason: 'Post-stress test evaluation',
      status: 'pending',
    },
    {
      appointmentid: 305,
      patientid: 108,
      patientname: 'Ishita Kapoor',
      patientemail: 'ishita.kapoor@example.com',
      appointmentdate: '2026-12-10',
      appointmenttime: '09:45 AM',
      reason: 'Annual preventive cardiac screening',
      status: 'completed',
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
    {
      prescriptionid: 402,
      patientid: 102,
      patientname: 'Vikram Patel',
      diagnosis: 'Stage 1 Hypertension & Dyslipidemia',
      notes: 'Continue 30 min brisk walking daily; recheck lipid panel in 4 weeks.',
      createdat: '2026-12-05T17:10:00Z',
      medicines: [
        { medicineid: 3, medicinename: 'Telmisartan', dosage: '40 mg', frequency: 'Once daily (AM)', duration: '30 days' },
        { medicineid: 4, medicinename: 'Rosuvastatin', dosage: '10 mg', frequency: 'Once nightly', duration: '30 days' },
      ],
    },
    {
      prescriptionid: 403,
      patientid: 106,
      patientname: 'Ananya Deshmukh',
      diagnosis: 'Borderline Hypercholesterolemia',
      notes: 'Follow Mediterranean diet and repeat fasting lipid profile after 6 weeks.',
      createdat: '2026-12-10T12:20:00Z',
      medicines: [
        { medicineid: 5, medicinename: 'Omega-3 Ethyl Esters', dosage: '1000 mg', frequency: 'Twice daily', duration: '45 days' },
      ],
    },
    {
      prescriptionid: 404,
      patientid: 107,
      patientname: 'Siddharth Rao',
      diagnosis: 'Sinus Tachycardia (Benign)',
      notes: 'Avoid excess caffeine and track resting pulse twice daily.',
      createdat: '2026-12-04T15:00:00Z',
      medicines: [
        { medicineid: 6, medicinename: 'Metoprolol Succinate', dosage: '25 mg', frequency: 'Once daily', duration: '14 days' },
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
    {
      vitalid: 503,
      patientid: 106,
      patientname: 'Ananya Deshmukh',
      bloodpressure: '118/76 mmHg',
      bloodsugar: '94 mg/dL',
      heartrate: 70,
      weightkg: 58.2,
      recordedat: '2026-12-10T11:30:00Z',
    },
    {
      vitalid: 504,
      patientid: 107,
      patientname: 'Siddharth Rao',
      bloodpressure: '128/82 mmHg',
      bloodsugar: '104 mg/dL',
      heartrate: 88,
      weightkg: 71.4,
      recordedat: '2026-12-04T14:20:00Z',
    },
    {
      vitalid: 505,
      patientid: 108,
      patientname: 'Ishita Kapoor',
      bloodpressure: '114/74 mmHg',
      bloodsugar: '91 mg/dL',
      heartrate: 68,
      weightkg: 55.8,
      recordedat: '2026-12-02T09:50:00Z',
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
    {
      doctorid: 3,
      name: 'Dr. Kabir Malhotra',
      email: 'kabir.malhotra@medportal.com',
      specialty: 'Orthopedics & Sports Medicine',
    },
    {
      doctorid: 4,
      name: 'Dr. Kavita Nair',
      email: 'kavita.nair@medportal.com',
      specialty: 'Preventive Diagnostics',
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
      uploaddate: '2026-12-04T11:20:00Z',
      doctorname: 'Dr. Meera Krishnan',
      specialty: 'Endocrinology',
    },
    {
      pdfid: 203,
      filepath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaddate: '2026-12-08T14:15:00Z',
      doctorname: 'Dr. Aarav Sharma',
      specialty: 'Cardiology & Internal Medicine',
    },
    {
      pdfid: 204,
      filepath: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      uploaddate: '2026-12-10T16:00:00Z',
      doctorname: 'Dr. Kavita Nair',
      specialty: 'Preventive Diagnostics',
    },
  ],
  appointments: [
    {
      appointmentid: 301,
      doctorid: 1,
      doctorname: 'Dr. Aarav Sharma',
      specialty: 'Cardiology & Internal Medicine',
      appointmentdate: '2026-12-15',
      appointmenttime: '10:30 AM',
      reason: 'Cardiac follow-up & ECG review',
      status: 'confirmed',
    },
    {
      appointmentid: 302,
      doctorid: 2,
      doctorname: 'Dr. Meera Krishnan',
      specialty: 'Endocrinology',
      appointmentdate: '2026-12-18',
      appointmenttime: '03:15 PM',
      reason: 'Thyroid & HbA1c quarterly review',
      status: 'pending',
    },
    {
      appointmentid: 303,
      doctorid: 4,
      doctorname: 'Dr. Kavita Nair',
      specialty: 'Preventive Diagnostics',
      appointmentdate: '2026-12-02',
      appointmenttime: '09:00 AM',
      reason: 'Annual comprehensive blood panel',
      status: 'completed',
    },
    {
      appointmentid: 304,
      doctorid: 3,
      doctorname: 'Dr. Kabir Malhotra',
      specialty: 'Orthopedics & Sports Medicine',
      appointmentdate: '2026-12-22',
      appointmenttime: '11:45 AM',
      reason: 'Knee mobility & posture assessment',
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
    {
      prescriptionid: 402,
      doctorname: 'Dr. Meera Krishnan',
      specialty: 'Endocrinology',
      diagnosis: 'Subclinical Hypothyroidism',
      notes: 'Take 30 minutes before breakfast on an empty stomach.',
      createdat: '2026-12-04T10:15:00Z',
      medicines: [
        { medicineid: 3, medicinename: 'Levothyroxine', dosage: '25 mcg', frequency: 'Once daily (AM)', duration: '60 days' },
      ],
    },
    {
      prescriptionid: 403,
      doctorname: 'Dr. Kavita Nair',
      specialty: 'Preventive Diagnostics',
      diagnosis: 'Vitamin D Insufficiency',
      notes: 'Take after lunch with a meal for optimal absorption.',
      createdat: '2026-12-02T13:30:00Z',
      medicines: [
        { medicineid: 4, medicinename: 'Cholecalciferol (Vit D3)', dosage: '60,000 IU', frequency: 'Once weekly', duration: '8 weeks' },
      ],
    },
  ],
  vitals: [
    {
      vitalid: 501,
      bloodpressure: '120/78 mmHg',
      bloodsugar: '95 mg/dL',
      heartrate: 72,
      weightkg: 62.2,
      recordedat: '2026-12-11T09:45:00Z',
      doctorname: 'Dr. Aarav Sharma',
    },
    {
      vitalid: 502,
      bloodpressure: '124/80 mmHg',
      bloodsugar: '98 mg/dL',
      heartrate: 74,
      weightkg: 62.5,
      recordedat: '2026-12-08T10:15:00Z',
      doctorname: 'Dr. Aarav Sharma',
    },
    {
      vitalid: 503,
      bloodpressure: '126/82 mmHg',
      bloodsugar: '101 mg/dL',
      heartrate: 76,
      weightkg: 62.9,
      recordedat: '2026-12-04T11:00:00Z',
      doctorname: 'Dr. Meera Krishnan',
    },
    {
      vitalid: 504,
      bloodpressure: '128/84 mmHg',
      bloodsugar: '103 mg/dL',
      heartrate: 78,
      weightkg: 63.1,
      recordedat: '2026-12-01T09:15:00Z',
      doctorname: 'Dr. Kavita Nair',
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
    totalDoctors: 5,
    totalPatients: 7,
    totalAppointments: 6,
    totalPrescriptions: 12,
  },
  patients: [
    { patientid: 101, name: 'Neha Verma', email: 'patient.demo@medportal.com', phone: '+91 98111 22334', bloodgroup: 'O+' },
    { patientid: 102, name: 'Vikram Patel', email: 'vikram.patel@example.com', phone: '+91 98222 33445', bloodgroup: 'A+' },
    { patientid: 103, name: 'Rohan Mehta', email: 'rohan.mehta@example.com', phone: '+91 98333 44556', bloodgroup: 'B+' },
    { patientid: 104, name: 'Priya Nair', email: 'priya.nair@example.com', phone: '+91 98444 55667', bloodgroup: 'AB+' },
    { patientid: 105, name: 'Kabir Singh', email: 'kabir.singh@example.com', phone: '+91 98555 66778', bloodgroup: 'O-' },
    { patientid: 106, name: 'Ananya Deshmukh', email: 'ananya.deshmukh@example.com', phone: '+91 98666 77889', bloodgroup: 'A-' },
    { patientid: 107, name: 'Siddharth Rao', email: 'siddharth.rao@example.com', phone: '+91 98777 88990', bloodgroup: 'B-' },
  ],
  appointments: [
    { appointmentid: 301, doctorname: 'Dr. Aarav Sharma', patientname: 'Neha Verma', appointmentdate: '2026-12-15', appointmenttime: '10:30 AM', reason: 'Cardiac follow-up', status: 'confirmed' },
    { appointmentid: 302, doctorname: 'Dr. Aarav Sharma', patientname: 'Vikram Patel', appointmentdate: '2026-12-15', appointmenttime: '02:00 PM', reason: 'BP checkup', status: 'pending' },
    { appointmentid: 303, doctorname: 'Dr. Meera Krishnan', patientname: 'Priya Nair', appointmentdate: '2026-12-14', appointmenttime: '11:15 AM', reason: 'Thyroid review', status: 'completed' },
    { appointmentid: 304, doctorname: 'Dr. Aarav Sharma', patientname: 'Ananya Deshmukh', appointmentdate: '2026-12-16', appointmenttime: '11:15 AM', reason: 'Lipid profile review', status: 'confirmed' },
    { appointmentid: 305, doctorname: 'Dr. Kavita Nair', patientname: 'Rohan Mehta', appointmentdate: '2026-12-17', appointmenttime: '09:30 AM', reason: 'Annual preventive checkup', status: 'pending' },
    { appointmentid: 306, doctorname: 'Dr. Aarav Sharma', patientname: 'Siddharth Rao', appointmentdate: '2026-12-17', appointmenttime: '04:30 PM', reason: 'Stress test evaluation', status: 'pending' },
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
    {
      doctorid: 4,
      name: 'Dr. Kavita Nair',
      email: 'kavita.nair@medportal.com',
      specialty: 'Preventive Diagnostics',
      status: 'approved',
      notes: 'Verified medical license #MCI-53910',
    },
    {
      doctorid: 5,
      name: 'Dr. Arjun Verma',
      email: 'arjun.verma@medportal.com',
      specialty: 'Neurology',
      status: 'pending',
      notes: 'Submitted state medical council certificate',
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
    {
      logid: 3,
      actorrole: 'doctor',
      actorid: 1,
      action: 'PDF_REPORT_UPLOADED',
      details: 'Uploaded Cardiology Lab Panel #204 to Cloudinary Vault',
      createdat: '2026-12-08T14:15:00Z',
    },
    {
      logid: 4,
      actorrole: 'patient',
      actorid: 101,
      action: 'APPOINTMENT_BOOKED',
      details: 'Booked consultation #301 with Dr. Aarav Sharma',
      createdat: '2026-12-07T16:45:00Z',
    },
    {
      logid: 5,
      actorrole: 'admin',
      actorid: 1,
      action: 'DOCTOR_VERIFICATION',
      details: 'Doctor #4 (Dr. Kavita Nair) marked as approved',
      createdat: '2026-12-06T10:30:00Z',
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
