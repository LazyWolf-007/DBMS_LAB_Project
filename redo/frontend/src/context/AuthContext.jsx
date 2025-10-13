// frontend/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';

// 1. Create the context (the radio station)
const AuthContext = createContext(null);

// 2. Create the provider (the broadcasting tower)
// This component will manage the user's login state.
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  // This effect runs when the app starts to check if a user
  // was already logged in from a previous session.
  useEffect(() => {
    const storedUser = localStorage.getItem('userInfo');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // The login function that updates the state and saves to localStorage
  const login = (userData) => {
    localStorage.setItem('userInfo', JSON.stringify(userData));
    setUser(userData);
  };

  // The logout function that clears the state and localStorage
  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
  };

  // The value provided to all components that "tune in"
  const value = { user, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// 3. Create a custom hook to easily "tune in" to the context
export const useAuth = () => {
  return useContext(AuthContext);
};