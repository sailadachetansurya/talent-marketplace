import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MyProjectsList from '../components/MyProjectsList';
import { projectsAPI } from '../services/api';

function MyProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMyProjects = async () => {
      try {
        const response = await projectsAPI.myProjects();
        setProjects(response.data.projects || []);
      } catch (loadError) {
        setError(loadError.response?.data?.error || 'Failed to load projects');
      } finally {
        setLoading(false);
      }
    };

    fetchMyProjects();
  }, []);

  return (
    <main className="page-container">
      <header className="topbar">
        <div>
          <h1 className="page-title">My Projects</h1>
          <p className="page-subtitle">Track posted projects and their current assignment status.</p>
        </div>
        <div className="topbar-links">
          <Link className="badge" to="/dashboard">Dashboard</Link>
          <Link className="badge" to="/portfolio">Portfolio</Link>
          <Link className="badge" to="/browse">Browse Nearby</Link>
        </div>
      </header>

      <section className="panel">
        {loading ? <p className="helper-text">Loading projects...</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
        {!loading && !error ? <MyProjectsList projects={projects} /> : null}
      </section>
    </main>
  );
}

export default MyProjects;
