import PropTypes from 'prop-types';
import VerifiedBadge from './VerifiedBadge';

function ProjectDetail({ project }) {
  if (!project) {
    return <p className="helper-text">Project not found.</p>;
  }

  const [lng, lat] = project.location?.coordinates || [];

  return (
    <section className="stack">
      <h2>{project.title}</h2>
      {project.clientId?.verified ? <VerifiedBadge verified compact /> : null}
      <p>{project.description}</p>
      <p><strong>Skills:</strong> {project.skills?.join(', ')}</p>
      <p><strong>Budget:</strong> ${project.budget}</p>
      <p><strong>Deadline:</strong> {new Date(project.deadline).toLocaleDateString()}</p>
      <p><strong>Client location:</strong> {lat}, {lng}</p>
      {project.distanceKm !== null && project.distanceKm !== undefined ? <p><strong>Distance:</strong> {project.distanceKm} km</p> : null}
      <p><span className="badge warn">{project.status || 'open'}</span></p>
    </section>
  );
}

ProjectDetail.propTypes = {
  project: PropTypes.shape({
    title: PropTypes.string,
    description: PropTypes.string,
    skills: PropTypes.arrayOf(PropTypes.string),
    budget: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
    deadline: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
    status: PropTypes.string,
    distanceKm: PropTypes.number,
    location: PropTypes.shape({
      coordinates: PropTypes.arrayOf(PropTypes.number)
    }),
    clientId: PropTypes.shape({
      verified: PropTypes.bool
    })
  })
};

export default ProjectDetail;
