import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import RegisterForm from '../components/RegisterForm';

const TESTER_EMAIL = 'tester.client@talent.local';
const TESTER_PASSWORD = 'Test@12345';

function Login() {
	const navigate = useNavigate();
	const { login } = useAuth();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(false);
	const [info, setInfo] = useState('');

	const handleLogin = async (event) => {
		event.preventDefault();
		setError('');
		setInfo('');
		setLoading(true);
		try {
			const response = await authAPI.login({ email, password });
			login(response.data.token, response.data.user);
			navigate('/dashboard');
		} catch (loginError) {
			setError(loginError.response?.data?.error || 'Login failed');
		} finally {
			setLoading(false);
		}
	};

	const handleRegister = async (payload) => {
		const response = await authAPI.register(payload);
		login(response.data.token, response.data.user);
		navigate('/dashboard');
	};

	const fillTesterCredentials = () => {
		setEmail(TESTER_EMAIL);
		setPassword(TESTER_PASSWORD);
		setInfo('Tester credentials filled. Use Login to continue.');
		setError('');
	};

	return (
		<main className="page-container">
			<header className="topbar">
				<div>
					<h1 className="page-title">Talent Marketplace</h1>
					<p className="page-subtitle">Client and talent collaboration with geo-aware project discovery.</p>
				</div>
				<div className="topbar-links">
					<Link className="badge" to="/browse">Browse Projects</Link>
				</div>
			</header>

			<section className="split">
				<div className="panel">
					<form onSubmit={handleLogin} className="stack">
						<h2>Login</h2>
						<div className="field">
							<label htmlFor="login-email">Email</label>
							<input id="login-email" value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="you@company.com" />
						</div>
						<div className="field">
							<label htmlFor="login-password">Password</label>
							<input id="login-password" value={password} onChange={(e) => setPassword(e.target.value)} type="password" placeholder="Your password" />
						</div>

						{error ? <p className="error-text">{error}</p> : null}
						{info ? <p className="success-text">{info}</p> : null}

						<div className="toolbar">
							<button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Login'}</button>
							<button type="button" onClick={fillTesterCredentials}>Use Tester Credentials</button>
						</div>
						<p className="helper-text">Tester account: {TESTER_EMAIL} / {TESTER_PASSWORD}</p>
					</form>
				</div>

				<div className="panel">
					<RegisterForm onSubmit={handleRegister} />
				</div>
			</section>
		</main>
	);
}

export default Login;
