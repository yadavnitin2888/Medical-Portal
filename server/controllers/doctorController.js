const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sql = require('../utils/db');
const cloudinary = require('../config/cloudinaryConfig');
const multer = require('multer');
const checkPasswordStrength = require('../middleware/passwordMiddleware');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const upload = multer({
  dest: 'stepsAI/uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  },
});

const cleanupTempFile = (filePath) => {
  if (!filePath) return;
  fs.unlink(filePath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('Failed to clean up temp upload:', err.message);
    }
  });
};

// Signup
exports.signup = async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;
  const specialty = req.body.specialty?.trim();

  if (!name || !email || !password || !specialty) {
    return res.status(400).json({ error: 'All fields (name, email, password, specialty) are required.' });
  }
  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const passwordStrength = checkPasswordStrength(password);
  if (passwordStrength !== 'strong') {
    return res.status(400).json({ error: passwordStrength });
  }

  try {
    const doctor = await sql`SELECT DoctorID FROM Doctors WHERE email = ${email}`;
    if (doctor.length > 0) {
      return res.status(400).json({ error: 'Doctor already exists with same email.' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await sql`
      INSERT INTO Doctors (Name, Email, PasswordHash, Specialty)
      VALUES (${name}, ${email}, ${hashedPassword}, ${specialty})
    `;
    res.status(201).json({ message: 'Doctor registered successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error registering doctor' });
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
    const doctor = await sql`SELECT DoctorID, PasswordHash FROM Doctors WHERE email = ${email}`;
    if (doctor.length === 0) return res.status(404).json({ error: 'Doctor not found' });

    const isMatch = await bcrypt.compare(password, doctor[0].passwordhash);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: doctor[0].doctorid, role: 'doctor' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    );
    res.json({ token });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Upload PDF with file type/size validation and temp file cleanup
exports.uploadPDF = [
  (req, res, next) => {
    upload.single('pdf')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Invalid file upload' });
      }
      next();
    });
  },
  async (req, res) => {
    const file = req.file;
    const doctorId = req.doctorId;

    if (!file) {
      return res.status(400).json({ error: 'No PDF file found' });
    }

    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'uploads/pdf',
        resource_type: 'auto',
      });

      const uploadDate = new Date();
      const dbResponse = await sql`
        INSERT INTO PDFs (DoctorID, FilePath, UploadDate)
        VALUES (${doctorId}, ${result.secure_url}, ${uploadDate})
        RETURNING PDFID, FilePath, UploadDate
      `;

      const newPdf = dbResponse[0];
      res.status(201).json({
        message: 'PDF uploaded successfully',
        pdf: {
          pdfid: newPdf.pdfid,
          filepath: newPdf.filepath,
          uploaddate: newPdf.uploaddate,
        },
      });
    } catch (uploadError) {
      console.error('Error uploading PDF:', uploadError);
      res.status(500).json({ error: 'PDF upload failed' });
    } finally {
      cleanupTempFile(file.path);
    }
  },
];

// Fetch PDFs
exports.getPDFs = async (req, res) => {
  const doctorId = req.doctorId;
  try {
    const pdfs = await sql`
      SELECT PDFID, FilePath, UploadDate
      FROM PDFs
      WHERE DoctorID = ${doctorId}
      ORDER BY UploadDate DESC;
    `;
    res.status(200).json({ pdfs });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching PDFs' });
  }
};

// Delete PDF (DB + best-effort Cloudinary cleanup)
exports.deletePDF = async (req, res) => {
  const { pdfId } = req.body;
  const doctorId = req.doctorId;

  if (!pdfId) {
    return res.status(400).json({ error: 'pdfId is required' });
  }

  try {
    const pdf = await sql`
      SELECT FilePath
      FROM PDFs
      WHERE PDFID = ${pdfId} AND DoctorID = ${doctorId};
    `;

    if (pdf.length === 0) {
      return res.status(404).json({ error: 'PDF not found' });
    }

    await sql`
      DELETE FROM PDFs
      WHERE PDFID = ${pdfId} AND DoctorID = ${doctorId};
    `;

    try {
      const publicId = pdf[0].filepath.split('/').pop().split('.')[0];
      if (publicId) {
        await cloudinary.uploader.destroy(`uploads/pdf/${publicId}`);
      }
    } catch (cloudErr) {
      console.warn('Cloudinary cleanup warning:', cloudErr.message);
    }

    res.status(200).json({ message: 'PDF deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting PDF' });
  }
};

// Link Patient
exports.linkPatient = async (req, res) => {
  const { patientId } = req.body;
  if (!patientId) {
    return res.status(400).json({ error: 'patientId is required' });
  }

  try {
    const existing = await sql`
      SELECT 1 FROM DoctorPatient
      WHERE DoctorID = ${req.doctorId} AND PatientID = ${patientId}
    `;
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Patient is already linked' });
    }

    await sql`
      INSERT INTO DoctorPatient (DoctorID, PatientID)
      VALUES (${req.doctorId}, ${patientId})
    `;
    res.status(201).json({ message: 'Patient linked successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error linking patient' });
  }
};

// Fetch Doctor Details
exports.getDoctorDetails = async (req, res) => {
  const doctorId = req.doctorId;
  try {
    const doctor = await sql`
      SELECT Name, Email, Specialty, Phone, Address, ProfileImage, Hospital, Bio
      FROM Doctors
      WHERE DoctorID = ${doctorId};
    `;
    if (doctor.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }
    res.status(200).json({ doctor: doctor[0] });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching doctor details' });
  }
};

// Update Doctor Profile
exports.updateProfile = async (req, res) => {
  const doctorId = req.doctorId;
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const specialty = req.body.specialty?.trim();
  const phone = req.body.phone?.trim() || null;
  const address = req.body.address?.trim() || null;
  const profileImage = req.body.profileImage?.trim() || null;
  const hospital = req.body.hospital?.trim() || null;
  const bio = req.body.bio?.trim() || null;

  if (!name || !email || !specialty) {
    return res.status(400).json({ error: 'Name, email, and specialty are required.' });
  }
  if (!EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  try {
    const existing = await sql`
      SELECT DoctorID FROM Doctors WHERE Email = ${email} AND DoctorID <> ${doctorId}
    `;
    if (existing.length > 0) {
      return res.status(400).json({ error: 'Email is already in use by another doctor.' });
    }

    const [updated] = await sql`
      UPDATE Doctors
      SET Name = ${name},
          Email = ${email},
          Specialty = ${specialty},
          Phone = ${phone},
          Address = ${address},
          ProfileImage = ${profileImage},
          Hospital = ${hospital},
          Bio = ${bio}
      WHERE DoctorID = ${doctorId}
      RETURNING Name, Email, Specialty, Phone, Address, ProfileImage, Hospital, Bio
    `;
    res.status(200).json({ message: 'Profile updated successfully', doctor: updated });
  } catch (error) {
    res.status(500).json({ error: 'Error updating doctor profile' });
  }
};

// Fetch Patients not linked to the doctor
exports.getAvailablePatients = async (req, res) => {
  const doctorId = req.doctorId;
  try {
    const patients = await sql`
      SELECT p.PatientID, p.Name, p.Email
      FROM Patients p
      LEFT JOIN DoctorPatient dp ON p.PatientID = dp.PatientID AND dp.DoctorID = ${doctorId}
      WHERE dp.DoctorID IS NULL;
    `;
    res.status(200).json({ patients });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching available patients' });
  }
};

// Get My Patients
exports.getMyPatients = async (req, res) => {
  const doctorId = req.doctorId;
  try {
    const patients = await sql`
      SELECT p.PatientID, p.Name, p.Email
      FROM Patients p
      JOIN DoctorPatient dp ON p.PatientID = dp.PatientID
      WHERE dp.DoctorID = ${doctorId}
    `;
    res.status(200).json({ patients });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching patient details' });
  }
};

// Unlink Patient
exports.deleteLinkedPatient = async (req, res) => {
  const doctorId = req.doctorId;
  const { patientId } = req.body;
  if (!patientId) {
    return res.status(400).json({ error: 'patientId is required' });
  }

  try {
    await sql`
      DELETE FROM DoctorPatient
      WHERE DoctorID = ${doctorId} AND PatientID = ${patientId}
    `;
    res.status(200).json({ message: 'Patient unlinked successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Error unlinking patient' });
  }
};

// Module 1: Appointments
exports.getAppointments = async (req, res) => {
  try {
    const appointments = await sql`
      SELECT a.AppointmentID, a.PatientID, p.Name AS PatientName, p.Email AS PatientEmail,
             a.AppointmentDate, a.AppointmentTime, a.Reason, a.Status, a.CreatedAt
      FROM Appointments a
      JOIN Patients p ON a.PatientID = p.PatientID
      WHERE a.DoctorID = ${req.doctorId}
      ORDER BY a.AppointmentDate ASC, a.AppointmentTime ASC
    `;
    res.status(200).json({ appointments });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching appointments' });
  }
};

exports.createAppointment = async (req, res) => {
  const { patientId, appointmentDate, appointmentTime, reason } = req.body;
  if (!patientId || !appointmentDate || !appointmentTime) {
    return res.status(400).json({ error: 'patientId, appointmentDate, and appointmentTime are required.' });
  }

  try {
    const [created] = await sql`
      INSERT INTO Appointments (DoctorID, PatientID, AppointmentDate, AppointmentTime, Reason, Status)
      VALUES (${req.doctorId}, ${patientId}, ${appointmentDate}, ${appointmentTime}, ${reason || ''}, 'confirmed')
      RETURNING *
    `;
    res.status(201).json({ message: 'Appointment scheduled', appointment: created });
  } catch (error) {
    res.status(500).json({ error: 'Error creating appointment' });
  }
};

exports.updateAppointmentStatus = async (req, res) => {
  const { appointmentId, status } = req.body;
  if (!appointmentId || !['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Valid appointmentId and status are required.' });
  }

  try {
    await sql`
      UPDATE Appointments
      SET Status = ${status}
      WHERE AppointmentID = ${appointmentId} AND DoctorID = ${req.doctorId}
    `;
    res.status(200).json({ message: 'Appointment status updated' });
  } catch (error) {
    res.status(500).json({ error: 'Error updating appointment status' });
  }
};

// Module 2: Digital Prescriptions
exports.getPrescriptions = async (req, res) => {
  try {
    const rows = await sql`
      SELECT pr.PrescriptionID, pr.PatientID, p.Name AS PatientName, pr.Diagnosis, pr.Notes, pr.CreatedAt
      FROM Prescriptions pr
      JOIN Patients p ON pr.PatientID = p.PatientID
      WHERE pr.DoctorID = ${req.doctorId}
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

exports.createPrescription = async (req, res) => {
  const { patientId, diagnosis, notes, medicines } = req.body;
  if (!patientId || !diagnosis || !Array.isArray(medicines) || medicines.length === 0) {
    return res.status(400).json({ error: 'patientId, diagnosis, and at least one medicine are required.' });
  }

  try {
    const [pr] = await sql`
      INSERT INTO Prescriptions (DoctorID, PatientID, Diagnosis, Notes)
      VALUES (${req.doctorId}, ${patientId}, ${diagnosis}, ${notes || ''})
      RETURNING *
    `;

    for (const med of medicines) {
      await sql`
        INSERT INTO PrescriptionMedicines (PrescriptionID, MedicineName, Dosage, Frequency, Duration)
        VALUES (${pr.prescriptionid}, ${med.medicineName}, ${med.dosage}, ${med.frequency}, ${med.duration})
      `;
    }

    await sql`
      INSERT INTO AuditLogs (ActorRole, ActorID, Action, Details)
      VALUES ('doctor', ${req.doctorId}, 'PRESCRIPTION_CREATED', ${`Created Rx #${pr.prescriptionid} for Patient #${patientId}`})
    `;

    res.status(201).json({ message: 'Prescription created', prescription: pr });
  } catch (error) {
    res.status(500).json({ error: 'Error creating prescription' });
  }
};

// Module 3: Patient Vitals
exports.getVitals = async (req, res) => {
  try {
    const vitals = await sql`
      SELECT v.VitalID, v.PatientID, p.Name AS PatientName, v.BloodPressure, v.BloodSugar,
             v.HeartRate, v.WeightKg, v.RecordedAt
      FROM PatientVitals v
      JOIN Patients p ON v.PatientID = p.PatientID
      JOIN DoctorPatient dp ON v.PatientID = dp.PatientID
      WHERE dp.DoctorID = ${req.doctorId}
      ORDER BY v.RecordedAt DESC
    `;
    res.status(200).json({ vitals });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching vitals' });
  }
};

exports.addVitals = async (req, res) => {
  const { patientId, bloodPressure, bloodSugar, heartRate, weightKg } = req.body;
  if (!patientId) {
    return res.status(400).json({ error: 'patientId is required' });
  }

  try {
    const [vital] = await sql`
      INSERT INTO PatientVitals (PatientID, DoctorID, BloodPressure, BloodSugar, HeartRate, WeightKg)
      VALUES (${patientId}, ${req.doctorId}, ${bloodPressure || null}, ${bloodSugar || null}, ${heartRate || null}, ${weightKg || null})
      RETURNING *
    `;
    res.status(201).json({ message: 'Vitals recorded', vital });
  } catch (error) {
    res.status(500).json({ error: 'Error recording vitals' });
  }
};
