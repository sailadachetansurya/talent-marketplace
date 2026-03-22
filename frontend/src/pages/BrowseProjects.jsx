import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectsAPI } from '../services/api';
import NearbyProjectsList from '../components/NearbyProjectsList';
import { useAuth } from '../hooks/useAuth';

const defaultCoordinates = { lat: 12.9716, lng: 77.5946 };

function BrowseProjects() {
	const { isAuthenticated } = useAuth();
	const [projects, setProjects] = useState([]);
	const [coordinates, setCoordinates] = useState(defaultCoordinates);
	const [query, setQuery] = useState('');
	const [locationMode, setLocationMode] = useState('nearby');
	const [error, setError] = useState('');
	const [showLocationPrompt, setShowLocationPrompt] = useState(false);
	const [manualLocation, setManualLocation] = useState({ lat: '', lng: '' });

	useEffect(() => {
		if (!isAuthenticated) {
			setShowLocationPrompt(true);
		} else {
			if (navigator.geolocation) {
				navigator.geolocation.getCurrentPosition(
					(position) => {
						setCoordinates({ lat: position.coords.latitude, lng: position.coords.longitude });
					},
					() => {}
				);
			}
		}
	}, [isAuthenticated]);

	const loadNearby = async (coords = coordinates) => {
		setError('');
		try {
			const response = await projectsAPI.nearby(coords);
			setProjects(response.data.projects || []);
		} catch (loadError) {
			setError(loadError.response?.data?.error || 'Failed to load nearby projects');
		}
	};

	useEffect(() => {
		loadNearby(coordinates);
	}, [coordinates.lat, coordinates.lng]);

	const runSearch = async () => {
		setError('');
		try {
			const response = await projectsAPI.search({
				q: query,
				location: locationMode,
				lat: coordinates.lat,
				lng: coordinates.lng
			});
			setProjects(response.data.projects || []);
		} catch (searchError) {
			setError(searchError.response?.data?.error || 'Search failed');
		}
	};

	const handleUseCurrentLocation = () => {
		if (navigator.geolocation) {
			navigator.geolocation.getCurrentPosition(
				(position) => {
					setCoordinates({ lat: position.coords.latitude, lng: position.coords.longitude });
					setShowLocationPrompt(false);
				},
				(err) => {
					setError('Failed to get your location. Please enter manually.');
				}
			);
		} else {
			setError('Geolocation is not supported by your browser.');
		}
	};

	const handleManualLocationSubmit = () => {
		const lat = Number.parseFloat(manualLocation.lat);
		const lng = Number.parseFloat(manualLocation.lng);
		
		if (Number.isNaN(lat) || Number.isNaN(lng)) {
			setError('Please enter valid coordinates');
			return;
		}
		
		setCoordinates({ lat, lng });
		setShowLocationPrompt(false);
		setError('');
	};

	const handleSkipLocation = () => {
		setShowLocationPrompt(false);
	};

	return (
		<main className="page-container">
			{showLocationPrompt && (
				<div className="modal-overlay">
					<div className="modal-content">
						<div className="panel">
							<div className="stack">
								<h2>Set Your Location</h2>
								<p className="helper-text">To browse nearby projects, we need your location. Choose an option below:</p>
								
								<div className="stack">
									<button type="button" onClick={handleUseCurrentLocation} className="btn-primary">
										Use Current Location
									</button>

									<div style={{ textAlign: 'center', margin: '0.5rem 0', color: 'var(--text-muted)' }}>or</div>

									<div className="field">
										<label>Enter Coordinates Manually</label>
										<div className="grid-2">
											<input
												type="number"
												step="any"
												placeholder="Latitude"
												value={manualLocation.lat}
												onChange={(e) => setManualLocation({ ...manualLocation, lat: e.target.value })}
											/>
											<input
												type="number"
												step="any"
												placeholder="Longitude"
												value={manualLocation.lng}
												onChange={(e) => setManualLocation({ ...manualLocation, lng: e.target.value })}
											/>
										</div>
									</div>

									<button type="button" onClick={handleManualLocationSubmit}>
										Set Manual Location
									</button>

									<button type="button" onClick={handleSkipLocation} className="btn-text">
										Skip (use default location)
									</button>

									{error && <p className="error-text">{error}</p>}
								</div>
							</div>
						</div>
					</div>
				</div>
			)}

			<header className="topbar">
				<div>
					<h1 className="page-title">Browse Nearby Projects</h1>
					<p className="page-subtitle">Search by skills and distance-first matching within your area.</p>
				</div>
				<div className="topbar-links">
					{isAuthenticated ? (
						<>
							<Link className="badge" to="/dashboard">Dashboard</Link>
							<Link className="badge" to="/my-projects">My Projects</Link>
							<Link className="badge" to="/portfolio">Portfolio</Link>
						</>
					) : (
						<>
							<Link className="badge" to="/">← Back to Home</Link>
							<Link className="badge" to="/login">Sign In</Link>
							<Link className="badge" to="/register">Register</Link>
						</>
					)}
				</div>
			</header>

			<section className="panel stack">
				<div className="grid-2">
					<div className="field">
						<label htmlFor="search-query">Skills / Keywords</label>
						<input
							id="search-query"
							value={query}
							onChange={(event) => setQuery(event.target.value)}
							placeholder="python, react, figma"
						/>
					</div>
					<div className="field">
						<label htmlFor="search-location-mode">Location mode</label>
						<select id="search-location-mode" value={locationMode} onChange={(event) => setLocationMode(event.target.value)}>
							<option value="nearby">Nearby only</option>
							<option value="any">Any location</option>
						</select>
					</div>
				</div>

				<div className="toolbar">
					<button type="button" onClick={runSearch}>Search</button>
					<button type="button" onClick={() => loadNearby()}>Refresh Nearby</button>
					<span className="helper-text">Your search origin: {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}</span>
				</div>

				{error ? <p className="error-text">{error}</p> : null}
			</section>

			<section className="panel stack">
				<h2>Results</h2>
				<NearbyProjectsList projects={projects} originCoordinates={coordinates} />
			</section>

			<section className="panel">
				<h3>Map (optional)</h3>
				<p className="helper-text">Leaflet map integration is optional and can be added as next step with project pin markers.</p>
			</section>
		</main>
	);
}

export default BrowseProjects;
    