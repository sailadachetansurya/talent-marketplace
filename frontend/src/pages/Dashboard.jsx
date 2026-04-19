import { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ProjectForm from '../components/ProjectForm';
import { projectsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
	PlusCircle,
	Compass,
	FolderKanban,
	Star,
	CircleDollarSign,
	Briefcase,
	CalendarClock,
	Gauge,
	AlertTriangle,
	CheckCircle2,
	ArrowRight,
	BarChart3,
	Filter
} from 'lucide-react';

const formatCurrency = (value) => new Intl.NumberFormat('en-IN', {
	style: 'currency',
	currency: 'INR',
	maximumFractionDigits: 0
}).format(Number.isFinite(value) ? value : 0);

const formatDate = (value) => {
	if (!value) {
		return 'N/A';
	}

	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return 'N/A';
	}

	return date.toLocaleDateString('en-IN', {
		year: 'numeric',
		month: 'short',
		day: 'numeric'
	});
};

const daysUntil = (value) => {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return null;
	}

	const now = new Date();
	const diff = date.getTime() - now.getTime();
	return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const normalizeText = (value) => String(value || '').trim().toLowerCase();

function Dashboard() {
	const navigate = useNavigate();
	const { user } = useAuth();
	const isAdmin = user?.role === 'admin';
	const [projects, setProjects] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');
	const [adminFilters, setAdminFilters] = useState({
		status: 'all',
		skill: 'all',
		deadlineWindow: 'all',
		search: ''
	});

	const loadProjects = async () => {
		setLoading(true);
		setError('');
		try {
			let response;
			if (user?.role === 'admin') {
				response = await projectsAPI.viewAvailableProjects();
			} else if (user?.role === 'client') {
				response = await projectsAPI.myProjects();
			} else {
				response = await projectsAPI.viewAvailableProjects();
			}
			if (response && response.data) {
				setProjects(Array.isArray(response.data.projects) ? response.data.projects : []);
			}
		} catch (loadError) {
			console.error('Dashboard metrics load error:', loadError);
			const errorMsg = loadError?.response?.data?.error 
				|| loadError?.message 
				|| 'Failed to load dashboard metrics';
			setError(errorMsg);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (!user?.role) {
			return;
		}
		loadProjects();
	}, [user?.role]);

	const handleCreateProject = async (payload) => {
		await projectsAPI.create(payload);
		await loadProjects();
		setTimeout(() => {
			navigate('/my-projects');
		}, 800);
	};

	const availableSkills = useMemo(() => {
		const unique = new Set();
		projects.forEach((project) => {
			(project.skills || []).forEach((skill) => {
				const normalized = String(skill || '').trim();
				if (normalized) {
					unique.add(normalized);
				}
			});
		});
		return [...unique].sort((a, b) => a.localeCompare(b));
	}, [projects]);

	const filteredProjects = useMemo(() => {
		if (!isAdmin) {
			return projects;
		}

		const now = new Date();
		const query = normalizeText(adminFilters.search);

		return projects.filter((project) => {
			if (adminFilters.status !== 'all' && (project.status || 'open') !== adminFilters.status) {
				return false;
			}

			if (adminFilters.skill !== 'all') {
				const hasSkill = (project.skills || []).some((skill) => String(skill || '').trim() === adminFilters.skill);
				if (!hasSkill) {
					return false;
				}
			}

			if (adminFilters.deadlineWindow !== 'all') {
				const deadline = new Date(project.deadline);
				if (Number.isNaN(deadline.getTime())) {
					return false;
				}

				if (adminFilters.deadlineWindow === 'overdue' && !(deadline < now && project.status !== 'completed')) {
					return false;
				}

				if (adminFilters.deadlineWindow === 'next30') {
					const diffDays = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
					if (diffDays < 0 || diffDays > 30) {
						return false;
					}
				}

				if (adminFilters.deadlineWindow === 'next90') {
					const diffDays = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
					if (diffDays < 0 || diffDays > 90) {
						return false;
					}
				}
			}

			if (!query) {
				return true;
			}

			const title = normalizeText(project.title);
			const description = normalizeText(project.description);
			return title.includes(query) || description.includes(query);
		});
	}, [projects, adminFilters, isAdmin]);

	const chartData = useMemo(() => {
		const monthlyBuckets = [];
		const now = new Date();

		for (let i = 5; i >= 0; i -= 1) {
			const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
			monthlyBuckets.push({
				key: `${d.getFullYear()}-${d.getMonth()}`,
				label: d.toLocaleDateString('en-IN', { month: 'short' }),
				count: 0
			});
		}

		const monthlyMap = new Map(monthlyBuckets.map((bucket) => [bucket.key, bucket]));
		filteredProjects.forEach((project) => {
			const date = new Date(project.deadline || project.createdAt);
			if (Number.isNaN(date.getTime())) {
				return;
			}
			const key = `${date.getFullYear()}-${date.getMonth()}`;
			if (monthlyMap.has(key)) {
				monthlyMap.get(key).count += 1;
			}
		});

		const monthly = monthlyBuckets;
		const maxMonthly = Math.max(1, ...monthly.map((bucket) => bucket.count));

		const statusRows = ['open', 'accepted', 'assigned', 'completed'].map((status) => {
			const value = filteredProjects.filter((project) => (project.status || 'open') === status).length;
			return {
				status,
				value,
				width: filteredProjects.length > 0 ? (value / filteredProjects.length) * 100 : 0
			};
		});

		return {
			monthly,
			maxMonthly,
			statusRows
		};
	}, [filteredProjects]);

	const metrics = useMemo(() => {
		const sourceProjects = isAdmin ? filteredProjects : projects;
		const totalProjects = sourceProjects.length;
		const statusCount = {
			open: 0,
			accepted: 0,
			assigned: 0,
			completed: 0
		};

		let totalBudget = 0;
		let proposalCount = 0;
		const skillCounter = {};
		const now = Date.now();

		sourceProjects.forEach((project) => {
			const status = project.status || 'open';
			if (statusCount[status] !== undefined) {
				statusCount[status] += 1;
			}

			totalBudget += Number(project.budget || 0);
			proposalCount += Array.isArray(project.proposals) ? project.proposals.length : 0;

			(project.skills || []).forEach((skill) => {
				const normalized = String(skill || '').trim();
				if (!normalized) {
					return;
				}
				skillCounter[normalized] = (skillCounter[normalized] || 0) + 1;
			});
		});

		const activeProjects = statusCount.open + statusCount.accepted + statusCount.assigned;
		const completionRate = totalProjects > 0
			? Math.round((statusCount.completed / totalProjects) * 100)
			: 0;
		const avgBudget = totalProjects > 0 ? Math.round(totalBudget / totalProjects) : 0;
		const overdueProjects = sourceProjects.filter((project) => {
			if (!project.deadline || project.status === 'completed') {
				return false;
			}
			const deadline = new Date(project.deadline).getTime();
			return Number.isFinite(deadline) && deadline < now;
		}).length;

		const topSkills = Object.entries(skillCounter)
			.sort((a, b) => b[1] - a[1])
			.slice(0, 6)
			.map(([skill, count]) => ({ skill, count }));

		const upcomingDeadlines = [...sourceProjects]
			.filter((project) => project.deadline && project.status !== 'completed')
			.sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
			.slice(0, 5)
			.map((project) => ({
				id: project._id,
				title: project.title,
				status: project.status || 'open',
				deadline: project.deadline,
				daysLeft: daysUntil(project.deadline)
			}));

		return {
			totalProjects,
			activeProjects,
			completionRate,
			totalBudget,
			avgBudget,
			proposalCount,
			overdueProjects,
			statusCount,
			topSkills,
			upcomingDeadlines
		};
	}, [projects, filteredProjects, isAdmin]);

	const topProjects = useMemo(() => {
		return [...(isAdmin ? filteredProjects : projects)]
			.sort((a, b) => new Date(a.deadline || 0) - new Date(b.deadline || 0))
			.slice(0, 8);
	}, [projects, filteredProjects, isAdmin]);

	const clearAdminFilters = () => {
		setAdminFilters({
			status: 'all',
			skill: 'all',
			deadlineWindow: 'all',
			search: ''
		});
	};

	return (
		<main className="page-container">
			<header className="dashboard-header">
				<h1 className="page-title" style={{ fontSize: '3rem' }}>
					Welcome back, <span className="gradient-text">{user?.name || 'User'}</span>
				</h1>
				<p className="page-subtitle" style={{ fontSize: '1.2rem' }}>
					{isAdmin ? 'Overall operations dashboard with KPI controls and portfolio-level analytics.' : 'Decision dashboard for delivery, spend, and execution risk.'}
				</p>
			</header>

			{error ? <p className="error-text">{error}</p> : null}
			{loading ? <p className="helper-text">Loading dashboard metrics...</p> : null}

			{isAdmin ? (
				<>
					<section className="panel admin-filter-panel">
						<div className="admin-filter-head">
							<h3><Filter size={18} /> Data Filters</h3>
							<button type="button" className="btn-text" onClick={clearAdminFilters}>Clear</button>
						</div>
						<div className="admin-filter-grid">
							<div className="field">
								<label htmlFor="admin-search">Search</label>
								<input
									id="admin-search"
									placeholder="Project title or description"
									value={adminFilters.search}
									onChange={(event) => setAdminFilters((prev) => ({ ...prev, search: event.target.value }))}
								/>
							</div>
							<div className="field">
								<label htmlFor="admin-status">Status</label>
								<select
									id="admin-status"
									value={adminFilters.status}
									onChange={(event) => setAdminFilters((prev) => ({ ...prev, status: event.target.value }))}
								>
									<option value="all">All statuses</option>
									<option value="open">Open</option>
									<option value="accepted">Accepted</option>
									<option value="assigned">Assigned</option>
									<option value="completed">Completed</option>
								</select>
							</div>
							<div className="field">
								<label htmlFor="admin-skill">Skill</label>
								<select
									id="admin-skill"
									value={adminFilters.skill}
									onChange={(event) => setAdminFilters((prev) => ({ ...prev, skill: event.target.value }))}
								>
									<option value="all">All skills</option>
									{availableSkills.map((skill) => (
										<option key={skill} value={skill}>{skill}</option>
									))}
								</select>
							</div>
							<div className="field">
								<label htmlFor="admin-deadline">Deadline Window</label>
								<select
									id="admin-deadline"
									value={adminFilters.deadlineWindow}
									onChange={(event) => setAdminFilters((prev) => ({ ...prev, deadlineWindow: event.target.value }))}
								>
									<option value="all">All deadlines</option>
									<option value="next30">Next 30 days</option>
									<option value="next90">Next 90 days</option>
									<option value="overdue">Overdue only</option>
								</select>
							</div>
						</div>
						<p className="helper-text">Showing {filteredProjects.length} of {projects.length} projects.</p>
					</section>

					<section className="decision-kpis admin-kpis">
						<article className="decision-card">
							<div className="decision-card-header">
								<Briefcase size={20} />
								<span>Projects in View</span>
							</div>
							<strong>{metrics.totalProjects}</strong>
							<p>{metrics.activeProjects} active now</p>
						</article>
						<article className="decision-card">
							<div className="decision-card-header">
								<CircleDollarSign size={20} />
								<span>Total Budget</span>
							</div>
							<strong>{formatCurrency(metrics.totalBudget)}</strong>
							<p>Avg {formatCurrency(metrics.avgBudget)} per project</p>
						</article>
						<article className="decision-card">
							<div className="decision-card-header">
								<Gauge size={20} />
								<span>Completion Rate</span>
							</div>
							<strong>{metrics.completionRate}%</strong>
							<p>{metrics.proposalCount} proposals linked</p>
						</article>
						<article className={`decision-card ${metrics.overdueProjects > 0 ? 'decision-card-warn' : ''}`}>
							<div className="decision-card-header">
								<CalendarClock size={20} />
								<span>Overdue Risk</span>
							</div>
							<strong>{metrics.overdueProjects}</strong>
							<p>Need escalation</p>
						</article>
					</section>

					<section className="admin-analytics-grid">
						<section className="panel admin-chart-panel">
							<div className="admin-chart-head">
								<h3><BarChart3 size={18} /> 6-Month Deadline Trend</h3>
							</div>
							<div className="admin-vertical-chart">
								{chartData.monthly.map((bucket) => (
									<div key={bucket.key} className="admin-vertical-col">
										<div className="admin-vertical-bar-wrap">
											<div
												className="admin-vertical-bar"
												style={{ height: `${(bucket.count / chartData.maxMonthly) * 100}%` }}
											/>
										</div>
										<span>{bucket.label}</span>
										<strong>{bucket.count}</strong>
									</div>
								))}
							</div>
						</section>

						<section className="panel admin-chart-panel">
							<div className="admin-chart-head">
								<h3>Pipeline Distribution</h3>
							</div>
							<div className="status-bars">
								{chartData.statusRows.map((item) => (
									<div key={item.status} className="status-row">
										<div className="status-row-head">
											<span>{item.status}</span>
											<strong>{item.value}</strong>
										</div>
										<div className="status-track">
											<div className={`status-fill status-${item.status}`} style={{ width: `${item.width}%` }} />
										</div>
									</div>
								))}
							</div>
						</section>
					</section>

					<section className="panel">
						<div className="admin-chart-head" style={{ marginBottom: '1rem' }}>
							<h3>Project Snapshot</h3>
						</div>
						<div className="admin-table-wrap">
							<table className="admin-table">
								<thead>
									<tr>
										<th>Project</th>
										<th>Status</th>
										<th>Budget</th>
										<th>Deadline</th>
										<th>Skills</th>
									</tr>
								</thead>
								<tbody>
									{topProjects.map((project) => (
										<tr key={project._id || project.projectId}>
											<td>
												<Link to={`/projects/${project._id || project.projectId}`}>{project.title}</Link>
											</td>
											<td><span className={`badge status-badge status-${project.status || 'open'}`}>{project.status || 'open'}</span></td>
											<td>{formatCurrency(Number(project.budget || 0))}</td>
											<td>{formatDate(project.deadline)}</td>
											<td>{Array.isArray(project.skills) ? project.skills.length : 0}</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</section>
				</>
			) : null}

			{!isAdmin ? <section className="decision-kpis">
				<article className="decision-card">
					<div className="decision-card-header">
						<Briefcase size={20} />
						<span>Total Projects</span>
					</div>
					<strong>{metrics.totalProjects}</strong>
					<p>{metrics.activeProjects} currently active</p>
				</article>

				<article className="decision-card">
					<div className="decision-card-header">
						<CircleDollarSign size={20} />
						<span>Budget Booked</span>
					</div>
					<strong>{formatCurrency(metrics.totalBudget)}</strong>
					<p>Avg {formatCurrency(metrics.avgBudget)} per project</p>
				</article>

				<article className="decision-card">
					<div className="decision-card-header">
						<Gauge size={20} />
						<span>Completion Rate</span>
					</div>
					<strong>{metrics.completionRate}%</strong>
					<p>{metrics.proposalCount} total proposals across pipeline</p>
				</article>

				<article className={`decision-card ${metrics.overdueProjects > 0 ? 'decision-card-warn' : ''}`}>
					<div className="decision-card-header">
						<CalendarClock size={20} />
						<span>Delivery Risk</span>
					</div>
					<strong>{metrics.overdueProjects}</strong>
					<p>Overdue projects need follow-up</p>
				</article>
			</section> : null}

			{!isAdmin ? <div className="landing-features dashboard-quick-actions" style={{ margin: '0 0 3rem 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', maxWidth: '100%' }}>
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
			</div> : null}

			{!isAdmin ? <section className="decision-layout">
				<section className="panel stack decision-main-panel" style={{ alignSelf: 'start' }}>
					<div className="decision-strip">
						<div>
							<h3>Pipeline Health</h3>
							<p className="helper-text">Current distribution across project lifecycle stages.</p>
						</div>
					</div>

					<div className="status-bars">
						{['open', 'accepted', 'assigned', 'completed'].map((status) => {
							const value = metrics.statusCount[status];
							const width = metrics.totalProjects > 0 ? (value / metrics.totalProjects) * 100 : 0;

							return (
								<div key={status} className="status-row">
									<div className="status-row-head">
										<span>{status}</span>
										<strong>{value}</strong>
									</div>
									<div className="status-track">
										<div className={`status-fill status-${status}`} style={{ width: `${width}%` }} />
									</div>
								</div>
							);
						})}
					</div>

					<div className="decision-strip">
						<div>
							<h3>Upcoming Deadlines</h3>
							<p className="helper-text">Near-term commitments that require action.</p>
						</div>
					</div>

					<div className="deadline-list">
						{metrics.upcomingDeadlines.length > 0 ? metrics.upcomingDeadlines.map((project) => (
							<Link key={project.id} to={`/projects/${project.id}`} className="deadline-item">
								<div>
									<strong>{project.title}</strong>
									<p>{formatDate(project.deadline)} • {project.status}</p>
								</div>
								<span className={project.daysLeft !== null && project.daysLeft < 0 ? 'risk-badge danger' : 'risk-badge'}>
									{project.daysLeft === null ? 'No date' : project.daysLeft < 0 ? `${Math.abs(project.daysLeft)}d late` : `${project.daysLeft}d left`}
								</span>
							</Link>
						)) : <p className="helper-text">No active deadlines available.</p>}
					</div>

					<div className="decision-strip">
						<div>
							<h3>Demanded Skills</h3>
							<p className="helper-text">Most requested capabilities across your project portfolio.</p>
						</div>
					</div>
					<div className="dashboard-skill-cloud">
						{metrics.topSkills.length > 0 ? metrics.topSkills.map((item) => (
							<span key={item.skill} className="floating-pill tech-pill">
								{item.skill}
								<small>{item.count}</small>
							</span>
						)) : <p className="helper-text">Skills trend appears once projects include required skills.</p>}
					</div>
				</section>

				<div className="stack decision-side-panel" style={{ alignSelf: 'start' }}>
					<section className="panel decision-alert-panel">
						<h3>Manager Brief</h3>
						<div className="manager-brief-list">
							<div className="brief-item">
								<CheckCircle2 size={18} />
								<p>{metrics.statusCount.completed} projects are completed.</p>
							</div>
							<div className="brief-item">
								<AlertTriangle size={18} />
								<p>{metrics.overdueProjects > 0 ? `${metrics.overdueProjects} delivery risks need attention.` : 'No overdue projects right now.'}</p>
							</div>
							<div className="brief-item">
								<ArrowRight size={18} />
								<p>{metrics.statusCount.open} open projects can be accelerated by shortlisting proposals.</p>
							</div>
						</div>
					</section>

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
			</section> : null}
		</main>
	);
}

export default Dashboard;
