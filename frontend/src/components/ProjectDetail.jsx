import { MapPin, DollarSign, Calendar, Navigation, Briefcase } from 'lucide-react';

const extractProjectCity = (project) => {
  const cityFromLocation = project?.location?.city || project?.city;
  if (cityFromLocation) {
    return cityFromLocation;
  }

  const description = String(project?.description || '');
  const match = description.match(/Preferred location:\s*([^.,;]+)/i);
  return match?.[1]?.trim() || '';
};

function ProjectDetail({ project }) {
  if (!project) {
    return <p className="helper-text" style={{ textAlign: 'center', padding: '3rem' }}>Loading project details...</p>;
  }

  const [lng, lat] = project.location?.coordinates || [];
  const city = extractProjectCity(project);

  return (
    <div className="project-detail-layout">
      {/* Main Content Area */}
      <div className="stack" style={{ gap: '2rem' }}>
        <header>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
            <h1 style={{ fontSize: '2.5rem', margin: 0, lineHeight: 1.2 }}>{project.title}</h1>
            <span className={`badge ${project.status === 'open' ? 'success' : 'warn'}`} style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {project.status || 'open'}
            </span>
          </div>
          <p className="helper-text">Posted recently</p>
        </header>

        <section>
          <h3 style={{ borderBottom: '1px solid var(--border-primary)', paddingBottom: '0.8rem', marginBottom: '1rem' }}>About this Project</h3>
          <p style={{ lineHeight: 1.8, fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
            {project.description}
          </p>
        </section>

        <section>
          <h3 style={{ borderBottom: '1px solid var(--border-primary)', paddingBottom: '0.8rem', marginBottom: '1rem' }}>Required Skills</h3>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {project.skills?.map(skill => (
              <span key={skill} className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.05)', borderColor: 'transparent' }}>
                {skill}
              </span>
            ))}
            {(!project.skills || project.skills.length === 0) && <span className="helper-text">No specific skills listed.</span>}
          </div>
        </section>
      </div>

      {/* Sticky Sidebar Info */}
      <aside>
        <div className="panel stack" style={{ padding: '2rem', position: 'sticky', top: '100px', background: 'rgba(20,20,25,0.5)' }}>
          <h3 style={{ margin: '0 0 1rem 0' }}>Project Overview</h3>
          
          <div className="stack" style={{ gap: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ background: 'rgba(0, 240, 255, 0.1)', padding: '0.8rem', borderRadius: '12px', color: 'var(--accent-primary)' }}>
                <DollarSign size={24} />
              </div>
              <div>
                <p className="helper-text" style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>Budget</p>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '1.2rem' }}>${project.budget}</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ background: 'rgba(112, 0, 255, 0.1)', padding: '0.8rem', borderRadius: '12px', color: 'var(--accent-secondary)' }}>
                <Calendar size={24} />
              </div>
              <div>
                <p className="helper-text" style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>Deadline</p>
                <p style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                  {new Date(project.deadline).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '0.8rem', borderRadius: '12px', color: 'var(--text-secondary)' }}>
                <MapPin size={24} />
              </div>
              <div>
                <p className="helper-text" style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>Location</p>
                <p style={{ margin: 0, fontWeight: 500 }}>
                  Lat: {lat?.toFixed(4)}, Lng: {lng?.toFixed(4)}
                </p>
              </div>
            </div>

            {project.distanceKm !== null && project.distanceKm !== undefined && (
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <div style={{ background: 'rgba(0, 255, 157, 0.1)', padding: '0.8rem', borderRadius: '12px', color: 'var(--success)' }}>
                  <Navigation size={24} />
                </div>
                <div>
                  <p className="helper-text" style={{ fontSize: '0.8rem', textTransform: 'uppercase' }}>Distance from you</p>
                  <p style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
                    {Number(project.distanceKm).toFixed(1)} km{city ? ` • ${city}` : ''}
                  </p>
                </div>
              </div>
            )}
          </div>

          <button className="btn-primary" style={{ marginTop: '2rem', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
            <Briefcase size={18} /> Apply for Project
          </button>
        </div>
      </aside>
    </div>
  );
}

export default ProjectDetail;
