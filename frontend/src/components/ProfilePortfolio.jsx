import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';

const normalizeList = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return [...new Set(value.map((item) => String(item || '').trim()).filter(Boolean))];
};

const mergeLists = (...lists) => [...new Set(lists.flat().filter(Boolean))];

const SkillPill = ({ skill }) => <span className="skill-pill floating-pill">{skill}</span>;

SkillPill.propTypes = {
  skill: PropTypes.string.isRequired
};

function ProfilePortfolio({ portfolio = [], userProfile = {}, onUpload, onProfileSave }) {
  const [projectName, setProjectName] = useState('');
  const [techStack, setTechStack] = useState('');
  const [skills, setSkills] = useState([]);
  const [currentSkill, setCurrentSkill] = useState('');
  const [timeline, setTimeline] = useState('');
  const [details, setDetails] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileSkills, setProfileSkills] = useState([]);
  const [profileSkillInput, setProfileSkillInput] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  const profile = userProfile?.profile || {};
  const profileTechStack = useMemo(
    () => mergeLists(
      normalizeList(profile.techStack),
      normalizeList(userProfile?.techStack),
      ...portfolio.map((item) => normalizeList(item?.techStack))
    ),
    [portfolio, profile.techStack, userProfile?.techStack]
  );
  const profileCredentials = profile.credentials || [
    userProfile?.email ? `Email: ${userProfile.email}` : null,
    userProfile?.role ? `Role: ${userProfile.role}` : null,
    userProfile?.verified ? 'Verified' : 'Not verified'
  ].filter(Boolean);
  const portfolioCount = profile.portfolioCount || portfolio.length;

  useEffect(() => {
    setProfileName(userProfile?.username || userProfile?.name || '');
    setProfileSkills(normalizeList(userProfile?.skills));
  }, [userProfile]);

  const handleSkillKeyDown = (event) => {
    if (event.key === 'Enter' && currentSkill.trim()) {
      event.preventDefault();
      const nextSkill = currentSkill.trim();
      if (!skills.includes(nextSkill)) {
        setSkills([...skills, nextSkill]);
      }
      setCurrentSkill('');
    }
  };

  const removeSkill = (skillToRemove) => {
    setSkills(skills.filter((skill) => skill !== skillToRemove));
  };

  const handleProfileSkillKeyDown = (event) => {
    if (event.key === 'Enter' && profileSkillInput.trim()) {
      event.preventDefault();
      const nextSkill = profileSkillInput.trim();
      if (!profileSkills.includes(nextSkill)) {
        setProfileSkills([...profileSkills, nextSkill]);
      }
      setProfileSkillInput('');
    }
  };

  const removeProfileSkill = (skillToRemove) => {
    setProfileSkills(profileSkills.filter((skill) => skill !== skillToRemove));
  };

  const saveProfile = async () => {
    if (!profileName.trim()) {
      setProfileError('Username is required.');
      return;
    }

    setProfileError('');
    setProfileSaving(true);
    try {
      await onProfileSave({
        name: profileName.trim(),
        skills: profileSkills
      });
    } finally {
      setProfileSaving(false);
    }
  };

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
        skills,
        timeline: timeline.trim(),
        details: details.trim(),
        imageUrl: imageUrl.trim()
      });

      setProjectName('');
      setTechStack('');
      setSkills([]);
      setTimeline('');
      setDetails('');
      setImageUrl('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="stack portfolio-workbench">
      <div className="profile-summary-card panel">
        <div className="profile-summary-header">
          <div>
            <span className="section-kicker">User Profile</span>
            <h3>{profileName || 'Your username'}</h3>
            <p className="helper-text">A compact LinkedIn-style snapshot of who you are and what you do.</p>
          </div>
          <div className="profile-metrics">
            <div className="metric-card">
              <span>Username</span>
              <strong>{profileName || '—'}</strong>
            </div>
            <div className="metric-card">
              <span>Portfolio</span>
              <strong>{portfolioCount}</strong>
            </div>
            <div className="metric-card">
              <span>Skills</span>
              <strong>{profileSkills.length}</strong>
            </div>
          </div>
        </div>

        <div className="field">
          <label htmlFor="profile-username">Username</label>
          <input
            id="profile-username"
            value={profileName}
            onChange={(event) => setProfileName(event.target.value)}
            placeholder="Your display name"
          />
        </div>

        <div className="field">
          <label>User Credentials</label>
          <div className="chip-row">
            {profileCredentials.map((credential) => (
              <span key={credential} className="floating-pill muted-pill">{credential}</span>
            ))}
          </div>
          <p className="helper-text">Password is never exposed here.</p>
        </div>

        <div className="field">
          <label htmlFor="profile-skills">User Skills</label>
          <div className="skills-input skills-input--profile">
            {profileSkills.map((skill) => (
              <div key={skill} className="skill-pill input-skill-pill">
                {skill}
                <button type="button" onClick={() => removeProfileSkill(skill)} aria-label={`Remove ${skill}`}>
                  &times;
                </button>
              </div>
            ))}
            <input
              id="profile-skills"
              value={profileSkillInput}
              onChange={(event) => setProfileSkillInput(event.target.value)}
              onKeyDown={handleProfileSkillKeyDown}
              placeholder="Add a skill and press Enter"
            />
          </div>
        </div>

        <div className="field">
          <label>Tech Stack</label>
          <div className="chip-row chip-row-wrap">
            {profileTechStack.length > 0 ? (
              profileTechStack.map((item) => (
                <span key={item} className="floating-pill tech-pill">{item}</span>
              ))
            ) : (
              <p className="helper-text">Add portfolio items to surface your stack here.</p>
            )}
          </div>
        </div>

        {profileError ? <p className="error-text">{profileError}</p> : null}
        <button type="button" onClick={saveProfile} disabled={profileSaving} className="profile-action-button">
          {profileSaving ? 'Saving Profile...' : 'Save User Profile'}
        </button>
      </div>

      <div className="panel stack portfolio-form-panel">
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

        <div className="field">
          <label htmlFor="portfolio-skills">Skills</label>
          <div className="skills-input">
            {skills.map((skill) => (
              <div key={skill} className="skill-pill input-skill-pill">
                {skill}
                <button type="button" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`}>
                  &times;
                </button>
              </div>
            ))}
            <input
              id="portfolio-skills"
              value={currentSkill}
              onChange={(event) => setCurrentSkill(event.target.value)}
              onKeyDown={handleSkillKeyDown}
              placeholder="Add a skill and press Enter"
            />
          </div>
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
        <button type="button" onClick={upload} disabled={loading} className="profile-action-button">
          {loading ? 'Saving...' : 'Add Portfolio Item'}
        </button>

        <div className="portfolio-grid">
          {portfolio.length > 0 ? (
            portfolio.map((item, index) => {
              const normalized = typeof item === 'string'
                ? {
                    projectName: 'Legacy Portfolio Item',
                    techStack: [],
                    skills: [],
                    timeline: '',
                    details: '',
                    mediaUrl: item
                  }
                : item;

              const key = normalized._id || `${normalized.projectName}-${index}`;

              return (
                <article key={key} className="portfolio-item portfolio-card">
                  {normalized.mediaUrl ? <img src={normalized.mediaUrl} alt={normalized.projectName} loading="lazy" /> : null}
                  <div className="portfolio-card-body">
                    <div className="portfolio-card-heading">
                      <h4>{normalized.projectName}</h4>
                      {normalized.timeline ? <span className="floating-pill muted-pill">{normalized.timeline}</span> : null}
                    </div>
                    {normalized.details ? <p>{normalized.details}</p> : null}
                    <div className="chip-row chip-row-wrap">
                      {normalizeList(normalized.skills).map((skill) => (
                        <SkillPill key={`${key}-skill-${skill}`} skill={skill} />
                      ))}
                      {normalizeList(normalized.techStack).map((tech) => (
                        <span key={`${key}-tech-${tech}`} className="floating-pill tech-pill">{tech}</span>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <p className="helper-text">No portfolio items yet.</p>
          )}
        </div>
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
        skills: PropTypes.arrayOf(PropTypes.string),
        timeline: PropTypes.string,
        details: PropTypes.string,
        mediaUrl: PropTypes.string
      })
    ])
  ),
  userProfile: PropTypes.shape({
    name: PropTypes.string,
    username: PropTypes.string,
    email: PropTypes.string,
    role: PropTypes.string,
    verified: PropTypes.bool,
    skills: PropTypes.arrayOf(PropTypes.string),
    techStack: PropTypes.arrayOf(PropTypes.string),
    portfolioCount: PropTypes.number,
    profile: PropTypes.shape({
      credentials: PropTypes.arrayOf(PropTypes.string),
      skills: PropTypes.arrayOf(PropTypes.string),
      techStack: PropTypes.arrayOf(PropTypes.string),
      portfolioCount: PropTypes.number,
      username: PropTypes.string
    })
  }),
  onProfileSave: PropTypes.func.isRequired,
  onUpload: PropTypes.func.isRequired
};

export default ProfilePortfolio;
