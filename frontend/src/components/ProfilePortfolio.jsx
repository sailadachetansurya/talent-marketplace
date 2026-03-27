import { useState } from 'react';
import PropTypes from 'prop-types';

function ProfilePortfolio({ portfolio = [], onUpload }) {
  const [projectName, setProjectName] = useState('');
  const [techStack, setTechStack] = useState('');
  const [timeline, setTimeline] = useState('');
  const [details, setDetails] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const upload = async () => {
    if (!projectName.trim()) {
      setError('Project name is required.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await onUpload({
        projectName: projectName.trim(),
        techStack: techStack.trim(),
        timeline: timeline.trim(),
        details: details.trim(),
        imageUrl: imageUrl.trim()
      });

      setProjectName('');
      setTechStack('');
      setTimeline('');
      setDetails('');
      setImageUrl('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="stack">
      <h3>Profile Portfolio</h3>
      <div className="field">
        <label htmlFor="portfolio-project-name">Project Name</label>
        <input
          id="portfolio-project-name"
          value={projectName}
          onChange={(event) => setProjectName(event.target.value)}
          placeholder="E-commerce storefront rebuild"
        />
      </div>

      <div className="field">
        <label htmlFor="portfolio-tech-stack">Tech Stack Used</label>
        <input
          id="portfolio-tech-stack"
          value={techStack}
          onChange={(event) => setTechStack(event.target.value)}
          placeholder="React, Node.js, MongoDB"
        />
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="portfolio-timeline">Timeline</label>
          <input
            id="portfolio-timeline"
            value={timeline}
            onChange={(event) => setTimeline(event.target.value)}
            placeholder="8 weeks"
          />
        </div>
        <div className="field">
          <label htmlFor="portfolio-details">Other Details</label>
          <input
            id="portfolio-details"
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="Handled SEO migration and analytics"
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="portfolio-image-url">Hosted Image URL (optional)</label>
        <input
          id="portfolio-image-url"
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          placeholder="https://images.example.com/my-project-cover.jpg"
        />
        <p className="helper-text">Images stay hosted externally. The app stores only this link.</p>
      </div>

      {error ? <p className="error-text">{error}</p> : null}
      <button type="button" onClick={upload} disabled={loading}>
        {loading ? 'Saving...' : 'Add Portfolio Item'}
      </button>

      <div className="portfolio-grid">
        {portfolio.map((item, index) => {
          const normalized = typeof item === 'string'
            ? {
                projectName: 'Legacy Portfolio Item',
                techStack: [],
                timeline: '',
                details: '',
                mediaUrl: item
              }
            : item;

          const key = normalized._id || `${normalized.projectName}-${index}`;

          return (
            <article key={key} className="portfolio-thumb stack">
              {normalized.mediaUrl ? <img src={normalized.mediaUrl} alt={normalized.projectName} loading="lazy" /> : null}
              <strong>{normalized.projectName}</strong>
              {normalized.techStack?.length ? <p>Tech: {normalized.techStack.join(', ')}</p> : null}
              {normalized.timeline ? <p>Timeline: {normalized.timeline}</p> : null}
              {normalized.details ? <p>{normalized.details}</p> : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}

ProfilePortfolio.propTypes = {
  portfolio: PropTypes.arrayOf(
    PropTypes.oneOfType([
      PropTypes.string,
      PropTypes.shape({
        _id: PropTypes.string,
        projectName: PropTypes.string,
        techStack: PropTypes.arrayOf(PropTypes.string),
        timeline: PropTypes.string,
        details: PropTypes.string,
        mediaUrl: PropTypes.string
      })
    ])
  ),
  onUpload: PropTypes.func.isRequired
};

export default ProfilePortfolio;
