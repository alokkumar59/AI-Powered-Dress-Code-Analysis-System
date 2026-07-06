import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();

  // 🔥 THE FIX: Check localStorage directly to bypass the React state delay!
  const isActuallyAuthenticated = isAuthenticated || localStorage.getItem("adminAuth") === "true";

  // If they don't have the auth token, kick them to login
  if (!isActuallyAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  // If they do have it, let them into the dashboard!
  return children;
};

export default ProtectedRoute;
