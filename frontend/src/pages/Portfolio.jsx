import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProfilePortfolio from '../components/ProfilePortfolio';
import VerifiedBadge from '../components/VerifiedBadge';
import { usersAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

function Portfolio() {
  const { user, updateUser } = useAuth();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handlePortfolioUpload = async (formData) => {
    setMessage('');
    setError('');

    try {
      const response = await usersAPI.uploadPortfolio(formData);
      updateUser({
        ...user,
        portfolio: response.data.portfolio || []
      });
      setMessage('Portfolio updated successfully');
    } catch (uploadError) {
      setError(uploadError.response?.data?.error || 'Portfolio upload failed');
    }
  };

  return (
    <main className="page-container">
      <header className="topbar">
        <div>
          <h1 className="page-title">My Portfolio</h1>
          <p className="page-subtitle">
            Manage portfolio entries with hosted image links and showcase work samples.
            <VerifiedBadge verified={user?.verified} compact />
          </p>
        </div>
        <div className="topbar-links">
          <Link className="badge" to="/dashboard">Dashboard</Link>
          <Link className="badge" to="/my-projects">My Projects</Link>
          <Link className="badge" to="/browse">Browse</Link>
        </div>
      </header>

      <section className="panel">
        <ProfilePortfolio portfolio={user?.portfolio || []} onUpload={handlePortfolioUpload} />
        {message ? <p className="success-text">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
      </section>
    </main>
  );
}

export default Portfolio;
