import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AdminRegistration from "./pages/Auth/AdminRegistration";
import AdminLogin from "./pages/Auth/AdminLogin";
import Dashboard from "./pages/Dashboard/Dashboard";
import { ToastContainer } from "react-toastify";
import ProtectedRoute from "./util/ProtectedRoute";
import "react-toastify/dist/ReactToastify.css";
import Loader from "./components/common/Loader";
import { useState, useEffect } from "react";

const App = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time or wait for initial data
    const timer = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (loading) {
    return <Loader />;
  }

  return (
    <Router>
      <ToastContainer theme="dark" />
      <Routes>
        <Route path="/admin/register" element={<AdminRegistration />} />
        <Route path="/" element={<AdminLogin />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;
