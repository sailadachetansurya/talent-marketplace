import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectsAPI } from '../services/api';
import NearbyProjectsList from '../components/NearbyProjectsList';

const defaultCoordinates = { lat: 12.9716, lng: 77.5946 };

function BrowseProjects() {
	const [projects, setProjects] = useState([]);
	const [coordinates, setCoordinates] = useState(defaultCoordinates);
	const [query, setQuery] = useState('');
	const [locationMode, setLocationMode] = useState('nearby');
	const [error, setError] = useState('');

	useEffect(() => {
		if (navigator.geolocation) {
			navigator.geolocation.getCurrentPosition(
				(position) => {
					setCoordinates({ lat: position.coords.latitude, lng: position.coords.longitude });
				},
				() => {}
			);
		}
	}, []);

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

	return (
		<main className="page-container">
			<header className="topbar">
				<div>
					<h1 className="page-title">Browse Nearby Projects</h1>
					<p className="page-subtitle">Search by skills and distance-first matching within your area.</p>
				</div>
				<div className="topbar-links">
					<Link className="badge" to="/dashboard">Dashboard</Link>
					<Link className="badge" to="/my-projects">My Projects</Link>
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
					<span className="helper-text">Using coordinates: {coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}</span>
				</div>

				{error ? <p className="error-text">{error}</p> : null}
			</section>

			<section className="panel stack">
				<h2>Results</h2>
				<NearbyProjectsList projects={projects} />
			</section>

			<section className="panel">
				<h3>Map (optional)</h3>
				<p className="helper-text">Leaflet map integration is optional and can be added as next step with project pin markers.</p>
			</section>
		</main>
	);
}

export default BrowseProjects;
    