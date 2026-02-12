import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BrowseProjects from './pages/BrowseProjects';
import { useAuth } from './hooks/useAuth';
import MyProjects from './pages/MyProjects';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import './App.css';

function ProtectedRoute({ children }) {
  const { loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="page-container">
        <div className="panel">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <Router>
      <div className="app-shell">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/dashboard"
            element={(
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            )}
          />
          <Route
            path="/my-projects"
            element={(
              <ProtectedRoute>
                <MyProjects />
              </ProtectedRoute>
            )}
          />
          <Route path="/browse" element={<BrowseProjects />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
