import { Link } from 'react-router-dom';

function NearbyProjectsList({ projects }) {
  const sorted = [...projects].sort((a, b) => (a.distanceKm ?? 999999) - (b.distanceKm ?? 999999));

  if (!sorted.length) {
    return <p className="empty-state">No nearby projects found.</p>;
  }

  return (
    <div className="projects-grid">
      {sorted.map((project) => (
        <article key={project._id} className="project-card">
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <p><span className="badge">{Number(project.distanceKm || 0).toFixed(1)}km away</span></p>
          <p><span className="badge warn">{project.status || 'open'}</span></p>
          <Link to={`/projects/${project._id}`}>View Details</Link>
        </article>
      ))}
    </div>
  );
}

export default NearbyProjectsList;
