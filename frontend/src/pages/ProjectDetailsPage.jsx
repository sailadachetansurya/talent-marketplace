import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projectsAPI } from '../services/api';
import ProjectDetail from '../components/ProjectDetail';

function ProjectDetailsPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await projectsAPI.getById(id);
        setProject(response.data.project);
      } catch (loadError) {
        setError(loadError.response?.data?.error || 'Failed to load project details');
      }
    };

    fetchProject();
  }, [id]);

  return (
    <main className="page-container">
      <header className="topbar">
        <div>
          <h1 className="page-title">Project Details</h1>
          <p className="page-subtitle">Detailed project context, location and distance data.</p>
        </div>
        <div className="topbar-links">
          <Link className="badge" to="/browse">Back to Browse</Link>
        </div>
      </header>
      <section className="panel">
        {error ? <p className="error-text">{error}</p> : <ProjectDetail project={project} />}
      </section>
    </main>
  );
}

export default ProjectDetailsPage;
