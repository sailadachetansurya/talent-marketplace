import { useEffect, useState, useCallback } from 'react';
import { projectsAPI } from '../services/api';
import NearbyProjectsList from '../components/NearbyProjectsList';
import { useAuth } from '../hooks/useAuth';
import { MapPin, Search, RefreshCw, Crosshair } from 'lucide-react';
import { debounce } from 'lodash';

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

	const runSearch = async (searchQuery = query) => {
		setError('');
		try {
			const normalizedQuery = typeof searchQuery === 'string' ? searchQuery : query;
			const response = await projectsAPI.search({
				q: normalizedQuery,
				location: locationMode,
				lat: coordinates.lat,
				lng: coordinates.lng
			});
			setProjects(response.data.projects || []);
		} catch (searchError) {
			setError(searchError.response?.data?.error || 'Search failed');
		}
	};

	const debouncedSearch = useCallback(debounce(runSearch, 500), [coordinates, locationMode]);

	useEffect(() => {
		if (query) {
			debouncedSearch(query);
		}
		return () => {
			debouncedSearch.cancel();
		};
	}, [query, debouncedSearch]);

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
		if (query) {
			return;
		}

		if (locationMode === 'nearby') {
			loadNearby(coordinates);
			return;
		}

		runSearch('');
	}, [coordinates.lat, coordinates.lng, query, locationMode]);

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
		const lat = parseFloat(manualLocation.lat);
		const lng = parseFloat(manualLocation.lng);
		
		if (isNaN(lat) || isNaN(lng)) {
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
									<button type="button" onClick={handleUseCurrentLocation} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
										<Crosshair size={18} /> Use Current Location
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

			<header style={{ marginBottom: '2rem' }}>
				<h1 className="page-title">Discover Projects</h1>
				<p className="page-subtitle">Find high-quality opportunities tailored to your skills and location.</p>
			</header>

			<div className="sidebar-layout">
				<aside className="sidebar">
					<div className="panel stack" style={{ padding: '1.5rem' }}>
						<h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', marginTop: 0 }}>
							<Search size={18} /> Search Filters
						</h3>
						
						<div className="field">
							<label htmlFor="search-query">Skills / Keywords</label>
							<input
								id="search-query"
								value={query}
								onChange={(event) => setQuery(event.target.value)}
								placeholder="e.g. python, react, figma"
							/>
						</div>
						
						<div className="field">
							<label htmlFor="search-location-mode">Location Mode</label>
							<select id="search-location-mode" value={locationMode} onChange={(event) => setLocationMode(event.target.value)}>
								<option value="nearby">Nearby Only (10km)</option>
								<option value="any">Any Location (Global)</option>
							</select>
						</div>

						<div className="field" style={{ marginTop: '1rem' }}>
							<button type="button" onClick={() => runSearch(query)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
								<Search size={16} /> Apply Filters
							</button>
							<button type="button" onClick={() => loadNearby()} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', padding: '0.85rem' }}>
								<RefreshCw size={16} /> Refresh Nearby
							</button>
						</div>

						{error ? <p className="error-text" style={{ fontSize: '0.85rem', padding: '0.5rem' }}>{error}</p> : null}

						<div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-primary)' }}>
							<h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', marginTop: 0 }}>
								<MapPin size={18} /> Active Location
							</h3>
							<p className="helper-text">
								Lat: {coordinates.lat.toFixed(4)}<br/>
								Lng: {coordinates.lng.toFixed(4)}
							</p>
							<button type="button" onClick={() => setShowLocationPrompt(true)} className="btn-text" style={{ padding: 0, marginTop: '0.5rem' }}>
								Change Location
							</button>
						</div>
					</div>
				</aside>

				<section>
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
						<h2 style={{ margin: 0 }}>{projects.length} Results Found</h2>
					</div>
					<NearbyProjectsList projects={projects} viewerCoordinates={[coordinates.lng, coordinates.lat]} />
				</section>
			</div>
		</main>
	);
}

export default BrowseProjects;
    