import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import Login from './components/Login/Login';
import Dashboard from './components/Dashboard/Dashboard';
import PatientList from './components/Patients/PatientList';
import PatientForm from './components/Patients/PatientForm';
import ClinicalRecordList from './components/ClinicalRecords/ClinicalRecordList';
import ClinicalRecordForm from './components/ClinicalRecords/ClinicalRecordForm';
import ClinicalRecordsMain from './components/ClinicalRecords/ClinicalRecordsMain';
import AppointmentList from './components/Appointments/AppointmentList';
import AppointmentForm from './components/Appointments/AppointmentForm';
import UserList from './components/Admin/UserList';
import UserForm from './components/Admin/UserForm';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      fontSize: '18px'
    }}>Cargando...</div>;
  }

  return user ? <Layout>{children}</Layout> : <Navigate to="/login" />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      height: '100vh',
      fontSize: '18px'
    }}>Cargando...</div>;
  }

  return !user ? children : <Navigate to="/dashboard" />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login" element={
        <PublicRoute>
          <Login />
        </PublicRoute>
      } />

      {/* Rutas protegidas */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />

      {/* Rutas de pacientes */}
      <Route path="/patients" element={
        <ProtectedRoute>
          <PatientList />
        </ProtectedRoute>
      } />

      <Route path="/patients/new" element={
        <ProtectedRoute>
          <PatientForm />
        </ProtectedRoute>
      } />

      <Route path="/patients/edit/:id" element={
        <ProtectedRoute>
          <PatientForm />
        </ProtectedRoute>
      } />

      {/* Rutas de fichas clínicas */}
      <Route path="/clinical-records" element={
        <ProtectedRoute>
          <ClinicalRecordsMain />
        </ProtectedRoute>
      } />

      <Route path="/clinical-records/patient/:patientId" element={
        <ProtectedRoute>
          <ClinicalRecordList />
        </ProtectedRoute>
      } />

      <Route path="/clinical-records/new/:patientId" element={
        <ProtectedRoute>
          <ClinicalRecordForm />
        </ProtectedRoute>
      } />

      <Route path="/clinical-records/edit/:id" element={
        <ProtectedRoute>
          <ClinicalRecordForm />
        </ProtectedRoute>
      } />

      <Route path="/clinical-records/:id" element={
        <ProtectedRoute>
          <ClinicalRecordForm />
        </ProtectedRoute>
      } />

      {/* Rutas de citas */}
      <Route path="/appointments" element={
        <ProtectedRoute>
          <AppointmentList />
        </ProtectedRoute>
      } />

      <Route path="/appointments/new" element={
        <ProtectedRoute>
          <AppointmentForm />
        </ProtectedRoute>
      } />

      <Route path="/appointments/edit/:id" element={
        <ProtectedRoute>
          <AppointmentForm />
        </ProtectedRoute>
      } />

      <Route path="/appointments/:id" element={
        <ProtectedRoute>
          <AppointmentForm />
        </ProtectedRoute>
      } />

      {/* Rutas de Administración */}
      <Route path="/admin/users" element={
        <ProtectedRoute>
          <UserList />
        </ProtectedRoute>
      } />

      <Route path="/admin/users/new" element={
        <ProtectedRoute>
          <UserForm />
        </ProtectedRoute>
      } />

      <Route path="/admin/users/edit/:id" element={
        <ProtectedRoute>
          <UserForm />
        </ProtectedRoute>
      } />
      
      {/* Rutas por defecto */}
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
};

export default AppRoutes;