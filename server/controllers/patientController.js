const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sql = require('../utils/db');
const checkPasswordStrength = require('../middleware/passwordMiddleware');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Signup
exports.signup = async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required.' });
  }
  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const passwordStrength = checkPasswordStrength(password);
  if (passwordStrength !== 'strong') {
    return res.status(400).json({ error: passwordStrength });
  }

  try {
    const patient = await sql`SELECT PatientID FROM Patients WHERE email = ${email}`;
    if (patient.length > 0) {
      return res.status(400).json({ error: 'Patient already exists with same email.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await sql`
      INSERT INTO Patients (Name, Email, PasswordHash)
      VALUES (${name}, ${email}, ${hashedPassword})
    `;
    res.status(201).json({ message: 'Patient registered successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error registering Patient' });
  }
};

// Login
exports.login = async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const patient = await sql`SELECT PatientID, PasswordHash FROM Patients WHERE email = ${email}`;
    if (patient.length === 0) return res.status(404).json({ error: 'Patient not found' });

    const isMatch = await bcrypt.compare(password, patient[0].passwordhash);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: patient[0].patientid, role: 'patient' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    );
    res.json({ token });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Fetch Doctor Details for Patient Dashboard
exports.getDoctorDetails = async (req, res) => {
  const patientId = req.patientId;

  try {
    const doctors = await sql`
      SELECT d.Name, d.Email, d.Specialty
      FROM Doctors d
      JOIN DoctorPatient dp ON d.DoctorID = dp.DoctorID
      WHERE dp.PatientID = ${patientId};
    `;

    const patient = await sql`
      SELECT Name, Email, Phone, Address, ProfileImage, BloodGroup, EmergencyContact
      FROM Patients WHERE PatientID = ${patientId}
    `;
    res.status(200).json({ doctors, patient });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching doctor details' });
  }
};

// Update Patient Profile
exports.updateProfile = async (req, res) => {
  const patientId = req.patientId;
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const phone = req.body.phone?.trim() || null;
  const address = req.body.address?.trim() || null;
  const profileImage = req.body.profileImage?.trim() || null;
  const bloodGroup = req.body.bloodGroup?.trim() || null;
  const emergencyContact = req.body.emergencyContact?.trim() || null;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }
  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  try {
    const existing = await sql`
      SELECT PatientID FROM Patients WHERE Email = ${email} AND PatientID <> ${patientId}
    `;
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email is already in use by another patient.' });
    }

    const [updated] = await sql`
      UPDATE Patients
      SET Name = ${name},
          Email = ${email},
          Phone = ${phone},
          Address = ${address},
          ProfileImage = ${profileImage},
          BloodGroup = ${bloodGroup},
          EmergencyContact = ${emergencyContact}
      WHERE PatientID = ${patientId}
      RETURNING Name, Email, Phone, Address, ProfileImage, BloodGroup, EmergencyContact
    `;
    res.status(200).json({ message: 'Profile updated successfully', patient: updated });
  } catch (error) {
    res.status(500).json({ error: 'Error updating patient profile' });
  }
};

// Fetch PDFs uploaded by linked doctors
exports.getLinkedDoctorPDFs = async (req, res) => {
  const patientId = req.patientId;

  try {
    const pdfs = await sql`
      SELECT p.PDFID, p.FilePath, p.UploadDate, d.Name AS DoctorName, d.Specialty
      FROM PDFs p
      JOIN DoctorPatient dp ON p.DoctorID = dp.DoctorID
      JOIN Doctors d ON p.DoctorID = d.DoctorID
      WHERE dp.PatientID = ${patientId}
      ORDER BY p.UploadDate DESC;
    `;
    res.status(200).json({ pdfs });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching medical PDFs' });
  }
};

// Module 1: Patient Appointments
exports.getAppointments = async (req, res) => {
  try {
    const appointments = await sql`
      SELECT a.AppointmentID, a.DoctorID, d.Name AS DoctorName, d.Specialty,
             a.AppointmentDate, a.AppointmentTime, a.Reason, a.Status
      FROM Appointments a
      JOIN Doctors d ON a.DoctorID = d.DoctorID
      WHERE a.PatientID = ${req.patientId}
      ORDER BY a.AppointmentDate ASC, a.AppointmentTime ASC
    `;
    res.status(200).json({ appointments });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching appointments' });
  }
};

exports.bookAppointment = async (req, res) => {
  const { doctorId, appointmentDate, appointmentTime, reason } = req.body;
  if (!doctorId || !appointmentDate || !appointmentTime) {
    return res.status(400).json({ error: 'doctorId, appointmentDate, and appointmentTime are required.' });
  }

  try {
    const [created] = await sql`
      INSERT INTO Appointments (DoctorID, PatientID, AppointmentDate, AppointmentTime, Reason, Status)
      VALUES (${doctorId}, ${req.patientId}, ${appointmentDate}, ${appointmentTime}, ${reason || ''}, 'pending')
      RETURNING *
    `;
    res.status(201).json({ message: 'Appointment requested', appointment: created });
  } catch (error) {
    res.status(500).json({ error: 'Error booking appointment' });
  }
};

exports.cancelAppointment = async (req, res) => {
  const { appointmentId } = req.body;
  if (!appointmentId) {
    return res.status(400).json({ error: 'appointmentId is required' });
  }
  try {
    await sql`
      UPDATE Appointments
      SET Status = 'cancelled'
      WHERE AppointmentID = ${appointmentId} AND PatientID = ${req.patientId}
    `;
    res.status(200).json({ message: 'Appointment cancelled' });
  } catch (error) {
    res.status(500).json({ error: 'Error cancelling appointment' });
  }
};

// Module 2: Patient Prescriptions
exports.getPrescriptions = async (req, res) => {
  try {
    const rows = await sql`
      SELECT pr.PrescriptionID, d.Name AS DoctorName, d.Specialty, pr.Diagnosis, pr.Notes, pr.CreatedAt
      FROM Prescriptions pr
      JOIN Doctors d ON pr.DoctorID = d.DoctorID
      WHERE pr.PatientID = ${req.patientId}
      ORDER BY pr.CreatedAt DESC
    `;

    const prescriptions = await Promise.all(
      rows.map(async (pr) => {
        const medicines = await sql`
          SELECT MedicineID, MedicineName, Dosage, Frequency, Duration
          FROM PrescriptionMedicines
          WHERE PrescriptionID = ${pr.prescriptionid}
        `;
        return { ...pr, medicines };
      }),
    );

    res.status(200).json({ prescriptions });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching prescriptions' });
  }
};

// Module 3: Patient Vitals
exports.getVitals = async (req, res) => {
  try {
    const vitals = await sql`
      SELECT v.VitalID, v.BloodPressure, v.BloodSugar, v.HeartRate, v.WeightKg, v.RecordedAt,
             d.Name AS DoctorName
      FROM PatientVitals v
      LEFT JOIN Doctors d ON v.DoctorID = d.DoctorID
      WHERE v.PatientID = ${req.patientId}
      ORDER BY v.RecordedAt DESC
    `;
    res.status(200).json({ vitals });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching vitals' });
  }
};
