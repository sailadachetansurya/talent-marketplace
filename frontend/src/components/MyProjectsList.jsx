import PropTypes from 'prop-types';

function MyProjectsList({ projects }) {
  if (!projects.length) {
    return <p className="empty-state">No projects posted</p>;
  }

  return (
    <div className="projects-grid">
      {projects.map((project) => (
        <article key={project._id} className="project-card">
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <p><span className="badge success">{project.status === 'assigned' || project.status === 'completed' ? project.status : 'open'}</span></p>
          <p>Budget: ${project.budget}</p>
        </article>
      ))}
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
      budget: PropTypes.oneOfType([PropTypes.number, PropTypes.string])
    })
  ).isRequired
};

export default MyProjectsList;
