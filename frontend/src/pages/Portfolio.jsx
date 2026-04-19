import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ProfilePortfolio from '../components/ProfilePortfolio';
import VerifiedBadge from '../components/VerifiedBadge';
import { usersAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

function Portfolio() {
  const { user, updateUser } = useAuth();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      setLoadingProfile(true);
      try {
        const response = await usersAPI.me();
        if (!cancelled && response.data?.user) {
          updateUser(response.data.user);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.response?.data?.error || 'Failed to load profile data');
        }
      } finally {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [updateUser]);

  const handleProfileSave = async (formData) => {
    setMessage('');
    setError('');

    try {
      const response = await usersAPI.updateProfile(formData);
      updateUser(response.data.user || user);
      setMessage('Profile updated successfully');
    } catch (saveError) {
      setError(saveError.response?.data?.error || 'Profile save failed');
    }
  };

  const handlePortfolioUpload = async (formData) => {
    setMessage('');
    setError('');

    try {
      const response = await usersAPI.uploadPortfolio(formData);
      updateUser(response.data.user || {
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
        <ProfilePortfolio
          portfolio={user?.portfolio || []}
          userProfile={user}
          onProfileSave={handleProfileSave}
          onUpload={handlePortfolioUpload}
        />
        {loadingProfile ? <p className="helper-text">Syncing profile data...</p> : null}
        {message ? <p className="success-text">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
      </section>
    </main>
  );
}

export default Portfolio;
