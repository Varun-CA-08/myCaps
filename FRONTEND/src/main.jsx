import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';

import './index.css';

import FlightSearch from './components/FlightContent.jsx';
import BaggageContent from './components/BaggageContent.jsx';
import OperationContent from './components/OperationContent.jsx';
import DashboardContent from './components/DashboardContent.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';
import AuthForm from './components/Authform.jsx'; 

// Inline PrivateRoute wrapper (protects dashboard routes)
const PrivateRoute = () => {
  const isAuthenticated = localStorage.getItem('token');
  return isAuthenticated ? <Outlet /> : <Navigate to="/authform" replace />;
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        {/* Redirect root to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Private routes for dashboard */}
        <Route element={<PrivateRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Navigate to="home" replace />} />
            <Route path="home" element={<DashboardContent />} />
            <Route path="flight" element={<FlightSearch />} />
            <Route path="baggage" element={<BaggageContent />} />
            <Route path="operation" element={<OperationContent />} />

          </Route>
        </Route>

        {/* Public login form */}
        <Route path="/authform" element={<AuthForm />} />
        

        {/* Fallback for unmatched routes */}
        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);
