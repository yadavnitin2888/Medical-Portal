const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sql = require('../utils/db');

// Admin Login
exports.login = async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const admins = await sql`SELECT AdminID, PasswordHash FROM Admins WHERE Email = ${email}`;
    if (admins.length === 0) {
      return res.status(404).json({ error: 'Admin not found' });
    }

    const isMatch = await bcrypt.compare(password, admins[0].passwordhash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admins[0].adminid, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
    );
    res.json({ token });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// System Overview
exports.getOverview = async (req, res) => {
  try {
    const [doctors] = await sql`SELECT COUNT(*)::int AS count FROM Doctors`;
    const [patients] = await sql`SELECT COUNT(*)::int AS count FROM Patients`;
    const [appointments] = await sql`SELECT COUNT(*)::int AS count FROM Appointments`;
    const [prescriptions] = await sql`SELECT COUNT(*)::int AS count FROM Prescriptions`;

    res.status(200).json({
      stats: {
        totalDoctors: doctors.count,
        totalPatients: patients.count,
        totalAppointments: appointments.count,
        totalPrescriptions: prescriptions.count,
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching admin overview' });
  }
};

// List Doctors with verification status
exports.getDoctors = async (req, res) => {
  try {
    const doctors = await sql`
      SELECT d.DoctorID, d.Name, d.Email, d.Specialty,
             COALESCE(dv.Status, 'pending') AS status,
             dv.Notes, dv.ReviewedAt
      FROM Doctors d
      LEFT JOIN DoctorVerification dv ON d.DoctorID = dv.DoctorID
      ORDER BY d.DoctorID DESC
    `;
    res.status(200).json({ doctors });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching doctors' });
  }
};

// List all Patients
exports.getPatients = async (req, res) => {
  try {
    const patients = await sql`
      SELECT PatientID, Name, Email, Phone, BloodGroup
      FROM Patients
      ORDER BY PatientID DESC
    `;
    res.status(200).json({ patients });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching patients' });
  }
};

// List all Appointments
exports.getAppointments = async (req, res) => {
  try {
    const appointments = await sql`
      SELECT a.AppointmentID, d.Name AS DoctorName, p.Name AS PatientName,
             a.AppointmentDate, a.AppointmentTime, a.Reason, a.Status
      FROM Appointments a
      JOIN Doctors d ON a.DoctorID = d.DoctorID
      JOIN Patients p ON a.PatientID = p.PatientID
      ORDER BY a.AppointmentDate DESC, a.AppointmentTime DESC
    `;
    res.status(200).json({ appointments });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching appointments' });
  }
};

// Approve or Reject Doctor
exports.verifyDoctor = async (req, res) => {
  const { doctorId, status, notes } = req.body;
  if (!doctorId || !['approved', 'rejected', 'pending'].includes(status)) {
    return res.status(400).json({ error: 'Valid doctorId and status are required.' });
  }

  try {
    await sql`
      INSERT INTO DoctorVerification (DoctorID, Status, Notes, ReviewedAt)
      VALUES (${doctorId}, ${status}, ${notes || null}, CURRENT_TIMESTAMP)
      ON CONFLICT (DoctorID)
      DO UPDATE SET Status = ${status}, Notes = ${notes || null}, ReviewedAt = CURRENT_TIMESTAMP
    `;

    await sql`
      INSERT INTO AuditLogs (ActorRole, ActorID, Action, Details)
      VALUES ('admin', ${req.adminId}, 'DOCTOR_VERIFICATION', ${`Doctor #${doctorId} marked as ${status}`})
    `;

    res.status(200).json({ message: `Doctor verification updated to ${status}` });
  } catch (error) {
    res.status(500).json({ error: 'Error updating doctor verification' });
  }
};

// Audit Logs
exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await sql`
      SELECT LogID, ActorRole, ActorID, Action, Details, CreatedAt
      FROM AuditLogs
      ORDER BY CreatedAt DESC
      LIMIT 50
    `;
    res.status(200).json({ logs });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching audit logs' });
  }
};

// Admin Profile
exports.getProfile = async (req, res) => {
  try {
    const [admin] = await sql`
      SELECT Name, Email, Phone, Address, ProfileImage
      FROM Admins WHERE AdminID = ${req.adminId}
    `;
    res.status(200).json({ admin });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching admin profile' });
  }
};

exports.updateProfile = async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const phone = req.body.phone?.trim() || null;
  const address = req.body.address?.trim() || null;
  const profileImage = req.body.profileImage?.trim() || null;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required.' });
  }

  try {
    const [updated] = await sql`
      UPDATE Admins
      SET Name = ${name}, Email = ${email}, Phone = ${phone}, Address = ${address}, ProfileImage = ${profileImage}
      WHERE AdminID = ${req.adminId}
      RETURNING Name, Email, Phone, Address, ProfileImage
    `;
    res.status(200).json({ message: 'Admin profile updated successfully', admin: updated });
  } catch (error) {
    res.status(500).json({ error: 'Error updating admin profile' });
  }
};
