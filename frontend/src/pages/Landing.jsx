import { Link } from 'react-router-dom';
import { Globe, ShieldCheck, Zap, ArrowRight, Code, Layers, Smartphone, Database, Twitter, Github, Linkedin, Instagram } from 'lucide-react';

function Landing() {
  return (
    <main className="landing-v2">
      <div className="landing-content-bounds">
        {/* Hero Section */}
        <section className="hero-split">
          <div className="hero-content">
            <div className="glow-badge">✨ Revolutionizing Freelance</div>
            <h1 className="mega-title">
              Unleash Your <br />
              <span className="gradient-text">True Potential.</span>
            </h1>
            <p className="hero-desc">
              Stop searching. Start connecting. The premium talent network built for the modern creator economy. Find projects locally, work globally.
            </p>
            <div className="hero-actions">
              <Link to="/browse" className="btn-text" style={{ fontSize: '1.1rem' }}>
                Explore Projects <ArrowRight size={18} />
              </Link>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-card primary">
              <Code size={32} color="var(--accent-primary)" />
              <h4>Frontend Architect</h4>
              <p>$120/hr • 2km away</p>
            </div>
            <div className="floating-card secondary">
              <Layers size={32} color="var(--accent-secondary)" />
              <h4>UI/UX Designer</h4>
              <p>Hiring Now</p>
            </div>
            <div className="floating-card tertiary">
              <Database size={32} color="var(--success)" />
              <h4>Backend Engineer</h4>
              <p>$90/hr • Remote</p>
            </div>
            <div className="floating-card quaternary">
              <Smartphone size={32} color="var(--warning)" />
              <h4>Mobile Dev</h4>
              <p>Looking for team</p>
            </div>
            <div className="orb-decoration"></div>
          </div>
        </section>
      </div>

      {/* Infinite Marquee - Now edge-to-edge outside bounds */}
      <div className="marquee-container">
        <div className="marquee-content">
          <span>React</span> • <span>Node.js</span> • <span>Figma</span> • <span>Python</span> • <span>Three.js</span> • <span>WebGL</span> • <span>TypeScript</span> • <span>UI/UX</span> • <span>Solidity</span> •
          <span>React</span> • <span>Node.js</span> • <span>Figma</span> • <span>Python</span> • <span>Three.js</span> • <span>WebGL</span> • <span>TypeScript</span> • <span>UI/UX</span> • <span>Solidity</span> •
          <span>React</span> • <span>Node.js</span> • <span>Figma</span> • <span>Python</span> • <span>Three.js</span> • <span>WebGL</span> • <span>TypeScript</span> • <span>UI/UX</span> • <span>Solidity</span> •
        </div>
      </div>

      <div className="landing-content-bounds">
        {/* Bento Box Features */}
        <section className="bento-section">
          <div className="bento-header">
            <h2 style={{ fontSize: '3rem' }}>Why Choose <span className="gradient-text">TalentMarket?</span></h2>
          </div>
          <div className="bento-grid">
            <div className="bento-item wide glass-panel">
              <Globe size={40} className="bento-icon" />
              <h3>Hyper-Local or Truly Global</h3>
              <p>Use our advanced geolocation engine to find gigs right down the street, or switch to global mode to collaborate with startups across the world.</p>
            </div>
            <div className="bento-item tall glass-panel">
              <ShieldCheck size={40} className="bento-icon" />
              <h3>Verified Clients</h3>
              <p>No more ghosting. Every client is vetted to ensure premium opportunities and guaranteed payments.</p>
            </div>
            <div className="bento-item glass-panel">
              <Zap size={40} className="bento-icon" />
              <h3>Instant Matches</h3>
              <p>AI-driven skill matching pushes the perfect projects to your dashboard instantly.</p>
            </div>
            <div className="bento-item glass-panel" style={{ background: 'linear-gradient(135deg, rgba(112,0,255,0.1), rgba(0,240,255,0.1))', textAlign: 'center', alignItems: 'center' }}>
              <h1 className="stat-massive">10k+</h1>
              <p style={{ color: 'var(--accent-primary)', fontWeight: 'bold', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Active Professionals</p>
            </div>
          </div>
        </section>

        {/* Dummy Footer for Socials */}
        <footer style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '4rem 0 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#fff' }}>Talent<span className="gradient-text">Market</span></h3>
            <p className="helper-text" style={{ marginTop: '0.5rem' }}>© 2026 Talent Marketplace. All rights reserved.</p>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="#" style={{ color: 'var(--text-secondary)' }}><Twitter size={24} /></Link>
            <Link to="#" style={{ color: 'var(--text-secondary)' }}><Github size={24} /></Link>
            <Link to="#" style={{ color: 'var(--text-secondary)' }}><Linkedin size={24} /></Link>
            <Link to="#" style={{ color: 'var(--text-secondary)' }}><Instagram size={24} /></Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

export default Landing;
