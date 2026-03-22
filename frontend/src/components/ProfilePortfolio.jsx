import { useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';

function ProfilePortfolio({ portfolio = [], onUpload }) {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [projectName, setProjectName] = useState('');
  const [techStack, setTechStack] = useState('');
  const [timeline, setTimeline] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const fileNames = useMemo(() => files.map((file) => file.name).join(', '), [files]);

  const selectFiles = (nextFiles) => {
    setFiles(Array.from(nextFiles || []));
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragOver(false);
    selectFiles(event.dataTransfer.files);
  };

  const upload = async () => {
    if (!projectName.trim()) {
      setError('Project name is required.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('projectName', projectName.trim());
      formData.append('techStack', techStack.trim());
      formData.append('timeline', timeline.trim());
      formData.append('details', details.trim());
      if (files[0]) {
        formData.append('portfolio', files[0]);
      }

      await onUpload(formData);
      setFiles([]);
      setProjectName('');
      setTechStack('');
      setTimeline('');
      setDetails('');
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

      <div
        className={`dropzone ${dragOver ? 'active' : ''}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <p>Drag and drop one image here (optional), or click to browse</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(event) => selectFiles(event.target.files)}
          style={{ display: 'none' }}
        />
      </div>

      {fileNames ? <p className="helper-text">Selected media: {fileNames}</p> : null}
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
