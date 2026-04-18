import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { projectsAPI } from '../services/api';
import ProjectDetail from '../components/ProjectDetail';
import { ArrowLeft } from 'lucide-react';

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
      <Link to="/browse" className="btn-text" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
        <ArrowLeft size={18} /> Back to Browse
      </Link>
      
      {error ? (
        <p className="error-text">{error}</p>
      ) : (
        <ProjectDetail project={project} />
      )}
    </main>
  );
}

export default ProjectDetailsPage;
