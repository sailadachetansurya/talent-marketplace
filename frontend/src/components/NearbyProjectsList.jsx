import { Link } from 'react-router-dom';
import { MapPin, Target, ArrowRight } from 'lucide-react';

const toRadians = (degrees) => (degrees * Math.PI) / 180;

const calculateDistanceKm = (from, to) => {
  if (!Array.isArray(from) || from.length !== 2 || !Array.isArray(to) || to.length !== 2) {
    return null;
  }

  const [fromLng, fromLat] = from.map(Number);
  const [toLng, toLat] = to.map(Number);
  if (![fromLng, fromLat, toLng, toLat].every(Number.isFinite)) {
    return null;
  }

  const earthRadiusKm = 6371;
  const dLat = toRadians(toLat - fromLat);
  const dLng = toRadians(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(fromLat)) * Math.cos(toRadians(toLat)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Number((earthRadiusKm * c).toFixed(2));
};

const extractCityFromProject = (project) => {
  const location = project?.location || {};
  const cityParts = [location.city, location.state, location.country, project?.city]
    .filter((part) => typeof part === 'string' && part.trim())
    .map((part) => part.trim());

  if (cityParts.length) {
    return [...new Set(cityParts)].join(', ');
  }

  const description = String(project?.description || '');
  const match = description.match(/Preferred location:\s*([^.,;]+)/i);
  return match?.[1]?.trim() || 'Unknown city';
};

function NearbyProjectsList({ projects, viewerCoordinates }) {
  const sorted = [...projects]
    .map((project) => {
      const projectCoordinates = project?.location?.coordinates;
      const computedDistance = calculateDistanceKm(viewerCoordinates, projectCoordinates);
      return {
        ...project,
        displayDistanceKm: Number.isFinite(Number(project.distanceKm))
          ? Number(project.distanceKm)
          : computedDistance
      };
    })
    .sort((a, b) => (a.displayDistanceKm ?? 999999) - (b.displayDistanceKm ?? 999999));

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
        const distanceLabel = Number.isFinite(Number(project.displayDistanceKm))
          ? `${Number(project.displayDistanceKm).toFixed(1)}km`
          : 'distance unavailable';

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
              <MapPin size={14} /> {city} · {distanceLabel}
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
