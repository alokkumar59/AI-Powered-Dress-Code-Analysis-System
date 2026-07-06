import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import AdminLanding from "./pages/AdminLanding";
// import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard/AdminDashboard";
import ProtectedRoute from "./routes/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import GlassLogin from "./components/GlassLogin";
import GuestRoute from "./routes/GuestRoute";
import EmployeeRegistration from "./pages/EmployeeRegistration";

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/*  User camera app */}
        <Route path="/" element={<Home />} />

        {/* Admin  landing */}
        <Route
          path="/admin"
          element={
            <GuestRoute>
              <AdminLanding />
            </GuestRoute>
          }
        />

        {/* Admin login */}
       <Route
          path="/admin/login"
          element={
            <GuestRoute>
              <GlassLogin />
            </GuestRoute>
          }
        />

        {/* Registration Page */}
       <Route
          path="/registration"
          element={

          <EmployeeRegistration/>
            // <ShareReport/>

          }
        />

        {/* Admin protected dashboard */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;
