import { Link } from 'react-router-dom';

function Landing() {
  return (
    <main className="landing-page">
      <div className="landing-container">
        <div className="landing-hero">
          <h1 className="landing-title">
            Talent <span className="gradient-text">Marketplace</span>
          </h1>
          <p className="landing-subtitle">
            Connect with skilled professionals and discover opportunities worldwide. 
            A premium platform bridging clients and talent for seamless collaboration.
          </p>
          
          <div className="landing-features">
            <div className="feature-card">
              <h3>Global Reach</h3>
              <p>Connect with talent from around the world or find local opportunities</p>
            </div>
            <div className="feature-card">
              <h3>Premium Projects</h3>
              <p>Access high-quality projects from verified clients and companies</p>
            </div>
            <div className="feature-card">
              <h3>Seamless Collaboration</h3>
              <p>Smart matching system to connect the right talent with the right projects</p>
            </div>
          </div>

          <div className="landing-cta">
            <Link to="/register" className="btn-primary">
              Get Started
            </Link>
            <Link to="/browse" className="btn-secondary">
              Browse Projects
            </Link>
            <Link to="/login" className="btn-secondary">
              Sign In
            </Link>
          </div>

          <div className="landing-stats">
            <div className="stat">
              <div className="stat-number">1000+</div>
              <div className="stat-label">Active Projects</div>
            </div>
            <div className="stat">
              <div className="stat-number">500+</div>
              <div className="stat-label">Talented Professionals</div>
            </div>
            <div className="stat">
              <div className="stat-number">50+</div>
              <div className="stat-label">Countries</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Landing;
