import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Globe, LayoutDashboard, FolderKanban, LogOut, UserCircle } from 'lucide-react';

function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();

  if (location.pathname === '/login' || location.pathname === '/register') {
    return null; // Hide navbar on auth pages
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <Globe className="navbar-icon" size={24} />
          <span>Talent<span className="gradient-text" style={{ fontSize: '1rem', marginLeft: '4px' }}>Market</span></span>
        </Link>
        
        <div className="navbar-links">
          {isAuthenticated ? (
            <>
              <Link to="/browse" className={`nav-link ${location.pathname === '/browse' ? 'active' : ''}`}>
                <Globe size={18} /> Browse
              </Link>
              <Link to="/dashboard" className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                <LayoutDashboard size={18} /> Dashboard
              </Link>
              <Link to="/my-projects" className={`nav-link ${location.pathname === '/my-projects' ? 'active' : ''}`}>
                <FolderKanban size={18} /> My Projects
              </Link>
              <Link to="/portfolio" className="nav-link">
                <UserCircle size={18} /> Profile
              </Link>
              <button onClick={logout} className="btn-text nav-link" style={{ color: 'var(--error)' }}>
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/browse" className="nav-link">
                Browse Projects
              </Link>
              <Link to="/login" className="nav-link">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary" style={{ padding: '0.5rem 1.5rem', fontSize: '0.9rem' }}>
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
