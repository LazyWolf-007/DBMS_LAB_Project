// frontend/src/components/AdminProtectedRoute.jsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

const AdminProtectedRoute = () => {
  const { admin, isLoading } = useAdminAuth(); 

  // If still loading (checking token/localStorage), show loader
  if (isLoading) {
    return <div>Loading...</div>;
  }

  // If logged in as admin, show the protected page
  if (admin) {
    return <Outlet />;
  }

  // Otherwise redirect to correct login route
  return <Navigate to="/login" replace />;
};

export default AdminProtectedRoute;
