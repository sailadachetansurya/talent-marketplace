import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import VerifiedBadge from './VerifiedBadge';
import { splitProjectDescription } from '../utils/projectDescription';

const toRadians = (degrees) => (degrees * Math.PI) / 180;

const haversineDistanceKm = (origin, destination) => {
  const [lng1, lat1] = origin;
  const [lng2, lat2] = destination;
  const earthRadiusKm = 6371;

  const deltaLat = toRadians(lat2 - lat1);
  const deltaLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(deltaLng / 2) ** 2;

  return earthRadiusKm * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

const resolveDistanceKm = (project, originCoordinates) => {
  if (Number.isFinite(project.distanceKm)) {
    return project.distanceKm;
  }

  if (!originCoordinates || !project?.location?.coordinates || project.location.coordinates.length !== 2) {
    return null;
  }

  const origin = [Number(originCoordinates.lng), Number(originCoordinates.lat)];
  const destination = [Number(project.location.coordinates[0]), Number(project.location.coordinates[1])];

  if (origin.some((value) => !Number.isFinite(value)) || destination.some((value) => !Number.isFinite(value))) {
    return null;
  }

  return Number(haversineDistanceKm(origin, destination).toFixed(2));
};

function NearbyProjectsList({ projects, originCoordinates }) {
  const sorted = [...projects].sort((a, b) => {
    const distanceA = resolveDistanceKm(a, originCoordinates);
    const distanceB = resolveDistanceKm(b, originCoordinates);
    return (distanceA ?? Number.POSITIVE_INFINITY) - (distanceB ?? Number.POSITIVE_INFINITY);
  });

  if (!sorted.length) {
    return <p className="empty-state">No nearby projects found.</p>;
  }

  return (
    <div className="projects-grid">
      {sorted.map((project) => (
        (() => {
          const parsed = splitProjectDescription(project.description);
          const resolvedDistanceKm = resolveDistanceKm(project, originCoordinates);
          return (
            <article key={project._id} className="project-card">
              <h3>{project.title}</h3>
              <VerifiedBadge verified={project.clientId?.verified} compact />
              {parsed.summary ? <p>{parsed.summary}</p> : null}
              {parsed.preferredLocation ? <p><span className="badge city">City: {parsed.preferredLocation}</span></p> : null}
              {parsed.requiredSkills.length ? <p><strong>Required skills:</strong> {parsed.requiredSkills.join(', ')}</p> : null}
              <p>
                <span className="badge">
                  {resolvedDistanceKm !== null ? `${resolvedDistanceKm.toFixed(1)}km away` : 'Distance unavailable'}
                </span>
              </p>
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
      location: PropTypes.shape({
        coordinates: PropTypes.arrayOf(PropTypes.number)
      }),
      clientId: PropTypes.shape({
        verified: PropTypes.bool
      })
    })
  ).isRequired,
  originCoordinates: PropTypes.shape({
    lat: PropTypes.number,
    lng: PropTypes.number
  })
};

export default NearbyProjectsList;
