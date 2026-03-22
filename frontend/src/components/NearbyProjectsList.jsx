import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import VerifiedBadge from './VerifiedBadge';
import { splitProjectDescription } from '../utils/projectDescription';

function NearbyProjectsList({ projects }) {
  const sorted = [...projects].sort((a, b) => (a.distanceKm ?? 999999) - (b.distanceKm ?? 999999));

  if (!sorted.length) {
    return <p className="empty-state">No nearby projects found.</p>;
  }

  return (
    <div className="projects-grid">
      {sorted.map((project) => (
        (() => {
          const parsed = splitProjectDescription(project.description);
          return (
            <article key={project._id} className="project-card">
              <h3>{project.title}</h3>
              <VerifiedBadge verified={project.clientId?.verified} compact />
              {parsed.summary ? <p>{parsed.summary}</p> : null}
              {parsed.preferredLocation ? <p><span className="badge city">City: {parsed.preferredLocation}</span></p> : null}
              {parsed.requiredSkills.length ? <p><strong>Required skills:</strong> {parsed.requiredSkills.join(', ')}</p> : null}
              <p><span className="badge">{Number(project.distanceKm || 0).toFixed(1)}km away</span></p>
              <p><span className="badge warn">{project.status || 'open'}</span></p>
              <Link to={`/projects/${project._id}`}>View Details</Link>
            </article>
          );
        })()
      ))}
    </div>
  );
}

NearbyProjectsList.propTypes = {
  projects: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      title: PropTypes.string,
      description: PropTypes.string,
      distanceKm: PropTypes.number,
      status: PropTypes.string,
      clientId: PropTypes.shape({
        verified: PropTypes.bool
      })
    })
  ).isRequired
};

export default NearbyProjectsList;
