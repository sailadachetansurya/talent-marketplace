import PropTypes from 'prop-types';
import VerifiedBadge from './VerifiedBadge';

function MyProjectsList({ projects }) {
  if (!projects.length) {
    return <p className="empty-state">No projects posted</p>;
  }

  return (
    <div className="projects-grid">
      {projects.map((project) => {
        const displayStatus = ['accepted', 'assigned', 'completed'].includes(project.status) ? project.status : 'open';
        return (
        <article key={project._id} className="project-card">
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <p><span className="badge success">{displayStatus}</span></p>
          {project.assignedTalentId ? (
            <p>
              Assigned to {project.assignedTalentId.name} <VerifiedBadge verified={project.assignedTalentId.verified} compact />
            </p>
          ) : null}
          <p>Budget: ${project.budget}</p>
        </article>
        );
      })}
    </div>
  );
}

MyProjectsList.propTypes = {
  projects: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      title: PropTypes.string,
      description: PropTypes.string,
      status: PropTypes.string,
      budget: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      assignedTalentId: PropTypes.shape({
        name: PropTypes.string,
        verified: PropTypes.bool
      })
    })
  ).isRequired
};

export default MyProjectsList;
