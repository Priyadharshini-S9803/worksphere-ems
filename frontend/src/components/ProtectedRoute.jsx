import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// This protects pages that need login
// If not logged in → redirect to /login
const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();

  if (loading) return <div className="flex justify-center items-center h-screen">Loading...</div>;
  
  if (!token) return <Navigate to="/login" />;
  
  return children;
};

export default ProtectedRoute;