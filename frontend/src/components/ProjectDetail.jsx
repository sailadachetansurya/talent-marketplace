import PropTypes from 'prop-types';
import VerifiedBadge from './VerifiedBadge';
import { splitProjectDescription } from '../utils/projectDescription';

function ProjectDetail({ project }) {
  if (!project) {
    return <p className="helper-text">Project not found.</p>;
  }

  const [lng, lat] = project.location?.coordinates || [];
  const parsed = splitProjectDescription(project.description);

  return (
    <section className="stack">
      <h2>{project.title}</h2>
      {project.clientId?.verified ? <VerifiedBadge verified compact /> : null}
      {parsed.summary ? <p>{parsed.summary}</p> : null}
      {parsed.preferredLocation ? <p><strong>Preferred location:</strong> {parsed.preferredLocation}</p> : null}
      {parsed.requiredSkills.length ? <p><strong>Required skills:</strong> {parsed.requiredSkills.join(', ')}</p> : null}
      {!parsed.requiredSkills.length ? <p><strong>Skills:</strong> {project.skills?.join(', ')}</p> : null}
      <p><strong>Budget:</strong> ${project.budget}</p>
      <p><strong>Deadline:</strong> {new Date(project.deadline).toLocaleDateString()}</p>
      <p><strong>Project coordinates:</strong> {lat}, {lng}</p>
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
