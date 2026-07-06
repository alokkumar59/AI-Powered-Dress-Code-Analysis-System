import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const GuestRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();

  // Check localStorage just like the ProtectedRoute does
  const isActuallyAuthenticated = isAuthenticated || localStorage.getItem("adminAuth") === "true";

  // If they are ALREADY logged in, kick them to the dashboard
  if (isActuallyAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // If they are a guest (not logged in), let them see the login page
  return children;
};

export default GuestRoute;
