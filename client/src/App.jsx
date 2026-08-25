import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/Home';
import About from './pages/About';
import BrowseProjects from './pages/BrowseProjects';
import BrowseFreelancers from './pages/BrowseFreelancers';
import FreelancerProfileView from './pages/FreelancerProfileView';
import ProjectDetails from './pages/ProjectDetails';
import Login from './pages/Login';
import Register from './pages/Register';

// Protected Pages
import ClientDashboard from './pages/ClientDashboard';
import FreelancerDashboard from './pages/FreelancerDashboard';
import CreateProject from './pages/CreateProject';
import MyProjects from './pages/MyProjects';
import ProposalsList from './pages/ProposalsList';
import SubmitProposal from './pages/SubmitProposal';
import MyProposals from './pages/MyProposals';
import ContractsList from './pages/ContractsList';
import ContractDetails from './pages/ContractDetails';
import Portfolio from './pages/Portfolio';
import Messages from './pages/Messages';
import PaymentsHistory from './pages/PaymentsHistory';
import Profile from './pages/Profile';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="text-center py-20 text-slate-500">Authenticating...</div>;
  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'CLIENT' ? '/client/dashboard' : '/freelancer/dashboard'} replace />;
  }

  return children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<BrowseProjects />} />
        <Route path="/projects/:id" element={<ProjectDetails />} />
        <Route path="/freelancers" element={<BrowseFreelancers />} />
        <Route path="/freelancers/:id" element={<FreelancerProfileView />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Dashboard & Workspace Pages */}
      <Route element={<DashboardLayout />}>
        <Route
          path="/client/dashboard"
          element={
            <ProtectedRoute allowedRoles={['CLIENT']}>
              <ClientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/freelancer/dashboard"
          element={
            <ProtectedRoute allowedRoles={['FREELANCER']}>
              <FreelancerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-project"
          element={
            <ProtectedRoute allowedRoles={['CLIENT']}>
              <CreateProject />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-projects"
          element={
            <ProtectedRoute allowedRoles={['CLIENT']}>
              <MyProjects />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/:id/proposals"
          element={
            <ProtectedRoute allowedRoles={['CLIENT']}>
              <ProposalsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects/:id/submit-proposal"
          element={
            <ProtectedRoute allowedRoles={['FREELANCER']}>
              <SubmitProposal />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-proposals"
          element={
            <ProtectedRoute allowedRoles={['FREELANCER']}>
              <MyProposals />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contracts"
          element={
            <ProtectedRoute>
              <ContractsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contracts/:id"
          element={
            <ProtectedRoute>
              <ContractDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portfolio"
          element={
            <ProtectedRoute allowedRoles={['FREELANCER']}>
              <Portfolio />
            </ProtectedRoute>
          }
        />
        <Route
          path="/messages"
          element={
            <ProtectedRoute>
              <Messages />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments"
          element={
            <ProtectedRoute>
              <PaymentsHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
