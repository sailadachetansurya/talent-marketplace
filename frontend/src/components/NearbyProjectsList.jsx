import { Link } from 'react-router-dom';
import { MapPin, Target, ArrowRight } from 'lucide-react';

const extractCityFromProject = (project) => {
  const cityFromLocation = project?.location?.city || project?.city;
  if (cityFromLocation) {
    return cityFromLocation;
  }

  const description = String(project?.description || '');
  const match = description.match(/Preferred location:\s*([^.,;]+)/i);
  return match?.[1]?.trim() || 'Unknown city';
};

function NearbyProjectsList({ projects }) {
  const sorted = [...projects].sort((a, b) => (a.distanceKm ?? 999999) - (b.distanceKm ?? 999999));

  if (!sorted.length) {
    return (
      <div className="empty-state">
        <Target size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
        <p>No nearby projects found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="projects-grid">
      {sorted.map((project) => {
        const city = extractCityFromProject(project);

        return (
        <article key={project._id || project.projectId} className="project-card stack" style={{ display: 'flex', flexDirection: 'column' }}>
          <div>
            <h3>{project.title}</h3>
            <p style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {project.description}
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 'auto', paddingTop: '1rem' }}>
            <span className="badge" style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <MapPin size={14} /> {city} · {Number(project.distanceKm || 0).toFixed(1)}km
            </span>
            <span className="badge warn" style={{ textTransform: 'capitalize' }}>
              {project.status || 'open'}
            </span>
          </div>
          
          <Link to={`/projects/${project._id || project.projectId}`} className="btn-secondary" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', padding: '0.8rem' }}>
            View Details <ArrowRight size={16} />
          </Link>
        </article>
      );
      })}
    </div>
  );
}

export default NearbyProjectsList;
