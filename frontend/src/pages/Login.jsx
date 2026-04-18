import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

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

	const fillTesterCredentials = () => {
		setEmail(TESTER_EMAIL);
		setPassword(TESTER_PASSWORD);
		setInfo('Tester credentials filled. Use Login to continue.');
		setError('');
	};

	return (
		<main className="auth-container">
			<header style={{ textAlign: 'center', marginBottom: '2rem' }}>
				<h1 className="page-title">Welcome Back</h1>
				<p className="page-subtitle">Sign in to your talent marketplace account</p>
			</header>

			<section className="centered-panel">
				<div className="panel-animated panel-login">
					<div className="border-line"></div>
					<div className="panel-content">
						<form onSubmit={handleLogin} className="stack">
							<h2>Sign In</h2>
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
							
							<div style={{ marginTop: '1rem', textAlign: 'center' }}>
								<p className="helper-text">
									Don't have an account? <Link to="/register" style={{ color: 'var(--accent-primary)', fontWeight: 'bold' }}>Register here</Link>
								</p>
							</div>
						</form>
					</div>
				</div>
			</section>
		</main>
	);
}

export default Login;
