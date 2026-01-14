import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from './context/AuthContext';

// Pages (to be created)
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CreateReservation from './pages/CreateReservation';
import MyReservations from './pages/MyReservations';
import AdminReservations from './pages/AdminReservations';
import AdminTables from './pages/AdminTables';
import Settings from './pages/Settings';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

const ProtectedRoute = ({ children, role }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

function App() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {user && <Navbar />}
      <div className="flex flex-1">
        {user && <Sidebar />}
        <main className={`flex-1 ${user ? 'p-8' : ''}`}>
          <Routes>
            <Route path="/login" element={!user ? <Login /> : <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} />} />
            <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
            
            {/* Customer Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute role="user">
                <CustomerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/reservations/new" element={
              <ProtectedRoute role="user">
                <CreateReservation />
              </ProtectedRoute>
            } />
            <Route path="/reservations/my" element={
              <ProtectedRoute role="user">
                <MyReservations />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/reservations" element={
              <ProtectedRoute role="admin">
                <AdminReservations />
              </ProtectedRoute>
            } />
            <Route path="/admin/tables" element={
              <ProtectedRoute role="admin">
                <AdminTables />
              </ProtectedRoute>
            } />

            <Route path="/settings" element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            } />

            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
