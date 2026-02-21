import { useState } from 'react';
import PropTypes from 'prop-types';

const initialState = {
  title: '',
  description: '',
  skills: '',
  budget: '',
  deadline: '',
  manualLocation: false,
  lat: '',
  lng: ''
};

function ProjectForm({ onSuccess }) {
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!form.title || !form.description || !form.skills || !form.budget || !form.deadline) {
      return 'All 6 fields are required.';
    }

    const budgetValue = Number(form.budget);
    if (!Number.isFinite(budgetValue) || budgetValue <= 0) {
      return 'Budget must be a positive number.';
    }

    if (new Date(form.deadline).toString() === 'Invalid Date') {
      return 'Deadline must be a valid date.';
    }

    return null;
  };

  const detectLocation = async () => {
    if (!navigator.geolocation) {
      throw new Error('Geolocation not supported in this browser.');
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => reject(new Error('Unable to detect location. Use manual location fields.')),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setFeedback('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      let location;
      if (form.manualLocation) {
        if (!form.lat || !form.lng) {
          throw new Error('Latitude and longitude are required for manual location.');
        }
        location = { lat: Number(form.lat), lng: Number(form.lng) };
      } else {
        location = await detectLocation();
      }

      const payload = {
        title: form.title,
        description: form.description,
        skills: form.skills.split(',').map((item) => item.trim()).filter(Boolean),
        budget: Number(form.budget),
        deadline: form.deadline,
        location
      };

      await onSuccess(payload);
      setFeedback('Project created successfully. Redirecting to My Projects...');
      setForm(initialState);
    } catch (submitError) {
      setError(submitError.response?.data?.error || submitError.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="stack">
      <h2>Create Project Listing</h2>
      <div className="field">
        <label htmlFor="project-title">Title</label>
        <input id="project-title" value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="e.g. Build a payment API" />
      </div>

      <div className="field">
        <label htmlFor="project-description">Description</label>
        <textarea id="project-description" value={form.description} onChange={(e) => setField('description', e.target.value)} placeholder="Describe goals, scope and deliverables" />
      </div>

      <div className="field">
        <label htmlFor="project-skills">Skills</label>
        <input id="project-skills" value={form.skills} onChange={(e) => setField('skills', e.target.value)} placeholder="python, fastapi, mongodb" />
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="project-budget">Budget</label>
          <input id="project-budget" type="number" value={form.budget} onChange={(e) => setField('budget', e.target.value)} placeholder="1500" />
        </div>
        <div className="field">
          <label htmlFor="project-deadline">Deadline</label>
          <input id="project-deadline" type="date" value={form.deadline} onChange={(e) => setField('deadline', e.target.value)} />
        </div>
      </div>

      <div className="field">
        <label>
          <input
            type="checkbox"
            checked={form.manualLocation}
            onChange={(e) => setField('manualLocation', e.target.checked)}
            style={{ width: 'auto', marginRight: '0.5rem' }}
          />
          Use manual location input
        </label>
      </div>

      {form.manualLocation ? (
        <div className="grid-2">
          <div className="field">
            <label htmlFor="project-lat">Latitude</label>
            <input id="project-lat" value={form.lat} onChange={(e) => setField('lat', e.target.value)} placeholder="12.9716" />
          </div>
          <div className="field">
            <label htmlFor="project-lng">Longitude</label>
            <input id="project-lng" value={form.lng} onChange={(e) => setField('lng', e.target.value)} placeholder="77.5946" />
          </div>
        </div>
      ) : (
        <p className="helper-text">Location will be auto-detected with GPS on submit.</p>
      )}

      {error ? <p className="error-text">{error}</p> : null}
      {feedback ? <p className="success-text">{feedback}</p> : null}

      <button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Post Project'}</button>
    </form>
  );
}

ProjectForm.propTypes = {
  onSuccess: PropTypes.func.isRequired
};

export default ProjectForm;
