import { useNavigate, Link } from 'react-router-dom';
import ProjectForm from '../components/ProjectForm';
import { projectsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { PlusCircle, Compass, FolderKanban, Star } from 'lucide-react';

function Dashboard() {
	const navigate = useNavigate();
	const { user } = useAuth();

	const handleCreateProject = async (payload) => {
		await projectsAPI.create(payload);
		setTimeout(() => {
			navigate('/my-projects');
		}, 800);
	};

	return (
		<main className="page-container">
			<header style={{ marginBottom: '3rem' }}>
				<h1 className="page-title" style={{ fontSize: '3rem' }}>Welcome back, <span className="gradient-text">{user?.name || 'User'}</span></h1>
				<p className="page-subtitle" style={{ fontSize: '1.2rem' }}>What would you like to achieve today?</p>
			</header>

			<div className="landing-features" style={{ margin: '0 0 3rem 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', maxWidth: '100%' }}>
				<Link to="/browse" className="feature-card" style={{ padding: '1.5rem', textDecoration: 'none' }}>
					<Compass className="feature-icon" size={32} />
					<h3 style={{ fontSize: '1.1rem' }}>Find Work</h3>
					<p style={{ fontSize: '0.9rem' }}>Browse local projects</p>
				</Link>
				<Link to="/my-projects" className="feature-card" style={{ padding: '1.5rem', textDecoration: 'none' }}>
					<FolderKanban className="feature-icon" size={32} />
					<h3 style={{ fontSize: '1.1rem' }}>Manage Projects</h3>
					<p style={{ fontSize: '0.9rem' }}>View your active gigs</p>
				</Link>
				<div className="feature-card" style={{ padding: '1.5rem', textDecoration: 'none', cursor: 'not-allowed', opacity: 0.7 }}>
					<Star className="feature-icon" size={32} />
					<h3 style={{ fontSize: '1.1rem' }}>Your Portfolio</h3>
					<p style={{ fontSize: '0.9rem' }}>Coming soon</p>
				</div>
			</div>

			<div className="split">
				<section className="panel stack" style={{ alignSelf: 'start' }}>
					<div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-primary)', paddingBottom: '1rem' }}>
						<PlusCircle className="navbar-icon" size={28} />
						<h2 style={{ margin: 0 }}>Post a New Project</h2>
					</div>
					<p className="helper-text" style={{ marginBottom: '1.5rem' }}>
						Need a freelancer? Post your project details here and talent will be able to find you instantly through the location-based matching system.
					</p>
					<ProjectForm onSuccess={handleCreateProject} />
				</section>
				
				<div className="stack" style={{ alignSelf: 'start' }}>
					<section className="panel">
						<h3>Account Status</h3>
						<div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
							<div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
								{user?.name?.[0]?.toUpperCase() || 'U'}
							</div>
							<div>
								<strong>{user?.email}</strong>
								<p style={{ margin: '0.2rem 0 0 0', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>Role: {user?.role || 'member'}</p>
							</div>
						</div>
					</section>

					<section className="panel" style={{ background: 'linear-gradient(135deg, rgba(112, 0, 255, 0.1), rgba(0, 240, 255, 0.1))', borderColor: 'rgba(0, 240, 255, 0.2)' }}>
						<h3>Pro Tip 💡</h3>
						<p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
							When posting a project, make sure to add accurate coordinates if it requires on-site work. This will help nearby freelancers find you more easily!
						</p>
					</section>
				</div>
			</div>
		</main>
	);
}

export default Dashboard;
