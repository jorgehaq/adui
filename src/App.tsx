// src/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProtectedRoute from "./routes/ProtectedRoute";

// const Dashboard = () => <h1>Bienvenido al dashboard</h1>;

import { useAuth } from "./hooks/useAuth";

const Dashboard = () => {
  const { logout } = useAuth();
  
  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Bienvenido al dashboard</h1>
      <button 
        onClick={handleLogout} 
        className="bg-red-600 text-white p-2 rounded hover:bg-red-700"
      >
        Cerrar sesión
      </button>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Ruta raíz que redirige */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;