import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BrowseProjects from './pages/BrowseProjects';
import { useAuth } from './hooks/useAuth';
import MyProjects from './pages/MyProjects';
import ProjectDetailsPage from './pages/ProjectDetailsPage';
import Navbar from './components/Navbar';
import './App.css';
import Portfolio from './pages/Portfolio';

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
        <div className="grid-overlay"></div>
        <Navbar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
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
          <Route
            path="/portfolio"
            element={(
              <ProtectedRoute>
                <Portfolio />
              </ProtectedRoute>
            )}
          />
          <Route path="/browse" element={<BrowseProjects />} />
          <Route path="/projects/:id" element={<ProjectDetailsPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
