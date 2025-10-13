// frontend/src/context/AdminAuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load admin from localStorage on mount
  useEffect(() => {
    try {
      const storedAdmin = localStorage.getItem('adminInfo');
      if (storedAdmin) {
        setAdmin(JSON.parse(storedAdmin));
      }
    } catch (error) {
      console.error("Failed to parse admin info from localStorage", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Login function: save to state + localStorage
  const adminLogin = (adminData) => {
    setAdmin(adminData);
    localStorage.setItem('adminInfo', JSON.stringify(adminData));
  };

  // Logout function: clear state + localStorage
  const adminLogout = () => {
    setAdmin(null);
    localStorage.removeItem('adminInfo');
  };

  const value = { admin, isLoading, adminLogin, adminLogout };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  return useContext(AdminAuthContext);
};
