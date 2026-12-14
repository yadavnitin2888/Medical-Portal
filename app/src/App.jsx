import PropTypes from 'prop-types';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import SignupPatient from './patients/SignupPatient';
import LoginPatient from './patients/LoginPatient';
import PatientDetails from './patients/PatientDetails';
import SignupDoctor from './doctors/SignupDoctor';
import LoginDoctor from './doctors/LoginDoctor';
import DoctorDetails from './doctors/DoctorDetails';
import AdminLogin from './admin/AdminLogin';
import AdminDashboard from './admin/AdminDashboard';
import Home from './Home';

const PublicOnlyRoute = ({ children }) => {
  if (localStorage.getItem('Dtoken')) {
    return <Navigate to="/doctor/dashboard" replace />;
  }
  if (localStorage.getItem('token')) {
    return <Navigate to="/patient/dashboard" replace />;
  }
  if (localStorage.getItem('Atoken')) {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return children;
};

PublicOnlyRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            <PublicOnlyRoute>
              <Home />
            </PublicOnlyRoute>
          }
        />

        {/* Patient Routes */}
        <Route
          path="/patient/signup"
          element={
            <PublicOnlyRoute>
              <SignupPatient />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/patient/login"
          element={
            <PublicOnlyRoute>
              <LoginPatient />
            </PublicOnlyRoute>
          }
        />
        <Route path="/patient/dashboard" element={<PatientDetails />} />

        {/* Doctor Routes */}
        <Route
          path="/doctor/signup"
          element={
            <PublicOnlyRoute>
              <SignupDoctor />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/doctor/login"
          element={
            <PublicOnlyRoute>
              <LoginDoctor />
            </PublicOnlyRoute>
          }
        />
        <Route path="/doctor/dashboard" element={<DoctorDetails />} />

        {/* Admin Routes */}
        <Route
          path="/admin/login"
          element={
            <PublicOnlyRoute>
              <AdminLogin />
            </PublicOnlyRoute>
          }
        />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
};

export default App;
