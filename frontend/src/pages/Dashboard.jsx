import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import ProjectForm from '../components/ProjectForm';
import ProfilePortfolio from '../components/ProfilePortfolio';
import VerifiedBadge from '../components/VerifiedBadge';
import { projectsAPI, usersAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const ADMIN_DEMO_PROJECTS = [
	{ id: 'p-review-1', name: 'Healthcare Booking Platform', owner: 'Nila Client', approved: false },
	{ id: 'p-review-2', name: 'Fintech Mobile App UI Revamp', owner: 'Ravi Client', approved: false }
];

const ADMIN_DEMO_PORTFOLIOS = [
	{ id: 'pf-review-1', talent: 'Asha Talent', title: 'E-commerce Replatform', approved: false },
	{ id: 'pf-review-2', talent: 'Kiran Talent', title: 'EdTech Dashboard UX', approved: false }
];

function Dashboard() {
	const navigate = useNavigate();
	const { user, logout, updateUser } = useAuth();
	const [message, setMessage] = useState('');
	const [error, setError] = useState('');
	const [adminProjects, setAdminProjects] = useState(ADMIN_DEMO_PROJECTS);
	const [adminPortfolios, setAdminPortfolios] = useState(ADMIN_DEMO_PORTFOLIOS);

	const handleCreateProject = async (payload) => {
		setError('');
		setMessage('');
		await projectsAPI.create(payload);
		setMessage('Project posted successfully. Redirecting...');
		setTimeout(() => {
			navigate('/my-projects');
		}, 800);
	};

	const handlePortfolioUpload = async (payload) => {
		setError('');
		setMessage('');
		try {
			const response = await usersAPI.uploadPortfolio(payload);
			updateUser({
				...user,
				portfolio: response.data.portfolio || []
			});
			setMessage('Portfolio updated');
		} catch (uploadError) {
			setError(uploadError.response?.data?.error || 'Portfolio upload failed');
		}
	};

	const approveDemoProject = (id) => {
		setAdminProjects((prev) => prev.map((item) => (item.id === id ? { ...item, approved: true } : item)));
	};

	const approveDemoPortfolio = (id) => {
		setAdminPortfolios((prev) => prev.map((item) => (item.id === id ? { ...item, approved: true } : item)));
	};

	return (
		<main className="page-container">
			<header className="topbar">
				<div>
					<h1 className="page-title">Dashboard</h1>
					<p className="page-subtitle">
						Welcome {user?.name || 'User'} · {user?.role || 'member'}
						<VerifiedBadge verified={user?.verified} compact />
					</p>
				</div>
				<div className="toolbar">
					<Link className="badge" to="/my-projects">My Projects</Link>
					<Link className="badge" to="/portfolio">Portfolio</Link>
					<Link className="badge" to="/browse">Browse Nearby</Link>
					<button onClick={logout} type="button">Logout</button>
				</div>
			</header>

			<section className="panel">
				<ProjectForm onSuccess={handleCreateProject} />
			</section>

			<section className="panel">
				<ProfilePortfolio portfolio={user?.portfolio || []} onUpload={handlePortfolioUpload} />
				{message ? <p className="success-text">{message}</p> : null}
				{error ? <p className="error-text">{error}</p> : null}
			</section>

			{user?.role === 'admin' ? (
				<section className="panel stack">
					<h2>Admin Review Queue (Demo)</h2>
					<p className="helper-text">Use this section to demo admin approval of projects and portfolio submissions.</p>
					<div className="split">
						<div className="stack">
							<h3>Pending Projects</h3>
							{adminProjects.map((item) => (
								<article key={item.id} className="project-card">
									<p><strong>{item.name}</strong></p>
									<p>Owner: {item.owner}</p>
									<p><span className={`badge ${item.approved ? 'success' : 'warn'}`}>{item.approved ? 'approved' : 'pending'}</span></p>
									<button type="button" onClick={() => approveDemoProject(item.id)} disabled={item.approved}>Approve Project</button>
								</article>
							))}
						</div>

						<div className="stack">
							<h3>Pending Portfolios</h3>
							{adminPortfolios.map((item) => (
								<article key={item.id} className="project-card">
									<p><strong>{item.title}</strong></p>
									<p>Talent: {item.talent}</p>
									<p><span className={`badge ${item.approved ? 'success' : 'warn'}`}>{item.approved ? 'approved' : 'pending'}</span></p>
									<button type="button" onClick={() => approveDemoPortfolio(item.id)} disabled={item.approved}>Approve Portfolio</button>
								</article>
							))}
						</div>
					</div>
				</section>
			) : null}
		</main>
	);
}

export default Dashboard;
