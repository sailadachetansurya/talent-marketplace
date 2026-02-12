function ProjectDetail({ project }) {
  if (!project) {
    return <p className="helper-text">Project not found.</p>;
  }

  const [lng, lat] = project.location?.coordinates || [];

  return (
    <section className="stack">
      <h2>{project.title}</h2>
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

export default ProjectDetail;
