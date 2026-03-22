import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import ProjectForm from '../components/ProjectForm';
import ProfilePortfolio from '../components/ProfilePortfolio';
import VerifiedBadge from '../components/VerifiedBadge';
import { projectsAPI, usersAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

function Dashboard() {
	const navigate = useNavigate();
	const { user, logout, updateUser } = useAuth();
	const [message, setMessage] = useState('');
	const [error, setError] = useState('');

	const handleCreateProject = async (payload) => {
		setError('');
		setMessage('');
		await projectsAPI.create(payload);
		setMessage('Project posted successfully. Redirecting...');
		setTimeout(() => {
			navigate('/my-projects');
		}, 800);
	};

	const handlePortfolioUpload = async (formData) => {
		setError('');
		setMessage('');
		try {
			const response = await usersAPI.uploadPortfolio(formData);
			updateUser({
				...user,
				portfolio: response.data.portfolio || []
			});
			setMessage('Portfolio updated');
		} catch (uploadError) {
			setError(uploadError.response?.data?.error || 'Portfolio upload failed');
		}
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
		</main>
	);
}

export default Dashboard;
