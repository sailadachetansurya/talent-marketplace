import { useNavigate, Link } from 'react-router-dom';
import ProjectForm from '../components/ProjectForm';
import { projectsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

function Dashboard() {
	const navigate = useNavigate();
	const { user, logout } = useAuth();

	const handleCreateProject = async (payload) => {
		await projectsAPI.create(payload);
		setTimeout(() => {
			navigate('/my-projects');
		}, 800);
	};

	return (
		<main className="page-container">
			<header className="topbar">
				<div>
					<h1 className="page-title">Dashboard</h1>
					<p className="page-subtitle">Welcome {user?.name || 'User'} · {user?.role || 'member'}</p>
				</div>
				<div className="toolbar">
					<Link className="badge" to="/my-projects">My Projects</Link>
					<Link className="badge" to="/browse">Browse Nearby</Link>
					<button onClick={logout} type="button">Logout</button>
				</div>
			</header>

			<section className="panel">
				<ProjectForm onSuccess={handleCreateProject} />
			</section>
		</main>
	);
}

export default Dashboard;
