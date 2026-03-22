import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';

const locationData = {
  'United States': {
    'California': ['Los Angeles', 'San Francisco', 'San Diego', 'Sacramento', 'San Jose'],
    'New York': ['New York City', 'Buffalo', 'Rochester', 'Albany', 'Syracuse'],
    'Texas': ['Houston', 'Dallas', 'Austin', 'San Antonio', 'Fort Worth'],
    'Florida': ['Miami', 'Orlando', 'Tampa', 'Jacksonville', 'Fort Lauderdale'],
    'Illinois': ['Chicago', 'Aurora', 'Naperville', 'Peoria', 'Springfield']
  },
  'United Kingdom': {
    'England': ['London', 'Manchester', 'Birmingham', 'Liverpool', 'Leeds'],
    'Scotland': ['Edinburgh', 'Glasgow', 'Aberdeen', 'Dundee', 'Inverness'],
    'Wales': ['Cardiff', 'Swansea', 'Newport', 'Wrexham', 'Barry'],
    'Northern Ireland': ['Belfast', 'Derry', 'Lisburn', 'Newry', 'Armagh']
  },
  'Canada': {
    'Ontario': ['Toronto', 'Ottawa', 'Mississauga', 'Hamilton', 'London'],
    'Quebec': ['Montreal', 'Quebec City', 'Laval', 'Gatineau', 'Sherbrooke'],
    'British Columbia': ['Vancouver', 'Victoria', 'Surrey', 'Burnaby', 'Richmond'],
    'Alberta': ['Calgary', 'Edmonton', 'Red Deer', 'Lethbridge', 'Medicine Hat']
  },
  'Australia': {
    'New South Wales': ['Sydney', 'Newcastle', 'Wollongong', 'Central Coast', 'Wagga Wagga'],
    'Victoria': ['Melbourne', 'Geelong', 'Ballarat', 'Bendigo', 'Shepparton'],
    'Queensland': ['Brisbane', 'Gold Coast', 'Sunshine Coast', 'Townsville', 'Cairns'],
    'Western Australia': ['Perth', 'Fremantle', 'Bunbury', 'Albany', 'Geraldton']
  },
  'India': {
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik'],
    'Karnataka': ['Bangalore', 'Mysore', 'Mangalore', 'Hubli', 'Belgaum'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem'],
    'Delhi': ['New Delhi', 'Delhi Cantonment', 'Dwarka', 'Rohini', 'Najafgarh']
  },
  'Germany': {
    'Bavaria': ['Munich', 'Nuremberg', 'Augsburg', 'Regensburg', 'Ingolstadt'],
    'North Rhine-Westphalia': ['Cologne', 'Düsseldorf', 'Dortmund', 'Essen', 'Bonn'],
    'Berlin': ['Berlin'],
    'Hamburg': ['Hamburg']
  }
};

const initialForm = {
  name: '',
  email: '',
  password: '',
  role: 'client',
  country: '',
  state: '',
  city: ''
};

function RegisterForm({ onSubmit, loading = false }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  const countries = useMemo(() => Object.keys(locationData), []);
  const states = useMemo(() => {
    return form.country ? Object.keys(locationData[form.country] || {}) : [];
  }, [form.country]);
  const cities = useMemo(() => {
    return form.country && form.state ? (locationData[form.country]?.[form.state] || []) : [];
  }, [form.country, form.state]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    
    if (name === 'country') {
      setForm((prev) => ({ ...prev, country: value, state: '', city: '' }));
    } else if (name === 'state') {
      setForm((prev) => ({ ...prev, state: value, city: '' }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.password) {
      setError('Name, email, and password are required.');
      return;
    }

    const payload = {
      name: form.name,
      email: form.email,
      password: form.password,
      role: form.role
    };

    // Add location if at least one field is filled
    if (form.country || form.state || form.city) {
      payload.location = {
        country: form.country,
        state: form.state,
        city: form.city
      };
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
      <h2>Create Account</h2>
      <div className="field">
        <label htmlFor="register-name">Name</label>
        <input 
          id="register-name" 
          name="name" 
          placeholder="Your full name" 
          value={form.name} 
          onChange={handleChange} 
        />
      </div>
      <div className="field">
        <label htmlFor="register-email">Email</label>
        <input 
          id="register-email" 
          name="email" 
          type="email" 
          placeholder="you@company.com" 
          value={form.email} 
          onChange={handleChange} 
        />
      </div>
      <div className="field">
        <label htmlFor="register-password">Password</label>
        <input 
          id="register-password" 
          name="password" 
          type="password" 
          placeholder="Choose a strong password" 
          value={form.password} 
          onChange={handleChange} 
        />
      </div>

      <div className="field">
        <label htmlFor="register-role">I am joining as</label>
        <select id="register-role" name="role" value={form.role} onChange={handleChange}>
          <option value="client">Client</option>
          <option value="talent">Talent</option>
        </select>
      </div>

      <div className="location-section">
        <h3>Location (Optional)</h3>
        <div className="field">
          <label htmlFor="register-country">Country</label>
          <select 
            id="register-country" 
            name="country" 
            value={form.country} 
            onChange={handleChange}
          >
            <option value="">Select Country</option>
            {countries.map(country => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
        </div>
        <div className="grid-2">
          <div className="field">
            <label htmlFor="register-state">State/Province</label>
            <select 
              id="register-state" 
              name="state" 
              value={form.state} 
              onChange={handleChange}
              disabled={!form.country}
            >
              <option value="">Select State</option>
              {states.map(state => (
                <option key={state} value={state}>{state}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="register-city">City</label>
            <select 
              id="register-city" 
              name="city" 
              value={form.city} 
              onChange={handleChange}
              disabled={!form.state}
            >
              <option value="">Select City</option>
              {cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error ? <p className="error-text">{error}</p> : null}
      <button type="submit" disabled={loading}>
        {loading ? 'Creating Account...' : 'Create Account'}
      </button>
    </form>
  );
}

RegisterForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool
};

export default RegisterForm;
