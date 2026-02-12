import { useState } from 'react';

const initialForm = {
  name: '',
  email: '',
  password: '',
  role: 'client',
  lat: '',
  lng: ''
};

function RegisterForm({ onSubmit, loading = false }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.password || !form.role) {
      setError('All required fields must be filled.');
      return;
    }

    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role
    };

    if (form.lat && form.lng) {
      payload.location = { lat: Number(form.lat), lng: Number(form.lng) };
    }

    try {
      await onSubmit(payload);
      setForm(initialForm);
    } catch (submissionError) {
      setError(submissionError.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="stack">
      <h2>Create account</h2>
      <div className="field">
        <label htmlFor="register-name">Name</label>
        <input id="register-name" name="name" placeholder="Your name" value={form.name} onChange={handleChange} />
      </div>
      <div className="field">
        <label htmlFor="register-email">Email</label>
        <input id="register-email" name="email" type="email" placeholder="you@company.com" value={form.email} onChange={handleChange} />
      </div>
      <div className="field">
        <label htmlFor="register-password">Password</label>
        <input id="register-password" name="password" type="password" placeholder="Choose a strong password" value={form.password} onChange={handleChange} />
      </div>

      <div className="field">
        <label htmlFor="register-role">Role</label>
        <select id="register-role" name="role" value={form.role} onChange={handleChange}>
          <option value="client">Client</option>
          <option value="talent">Talent</option>
        </select>
      </div>

      <div className="grid-2">
        <div className="field">
          <label htmlFor="register-lat">Latitude (optional)</label>
          <input id="register-lat" name="lat" placeholder="12.9716" value={form.lat} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="register-lng">Longitude (optional)</label>
          <input id="register-lng" name="lng" placeholder="77.5946" value={form.lng} onChange={handleChange} />
        </div>
      </div>

      {error ? <p className="error-text">{error}</p> : null}
      <button type="submit" disabled={loading}>{loading ? 'Creating...' : 'Create Account'}</button>
    </form>
  );
}

export default RegisterForm;
