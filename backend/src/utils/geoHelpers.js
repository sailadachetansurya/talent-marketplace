const toNumber = (value) => {
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : null;
};

const parseCoordinates = (location = {}) => {
	const lng = toNumber(location.lng ?? location.longitude);
	const lat = toNumber(location.lat ?? location.latitude);

	if (lng === null || lat === null) {
		return null;
	}

	if (lng < -180 || lng > 180 || lat < -90 || lat > 90) {
		return null;
	}

	return [lng, lat];
};

const getPointFromBodyOrUser = (requestBodyLocation, userLocation) => {
	const parsed = parseCoordinates(requestBodyLocation);
	if (parsed) {
		return { type: 'Point', coordinates: parsed };
	}

	if (
		userLocation &&
		userLocation.type === 'Point' &&
		Array.isArray(userLocation.coordinates) &&
		userLocation.coordinates.length === 2
	) {
		return {
			type: 'Point',
			coordinates: [Number(userLocation.coordinates[0]), Number(userLocation.coordinates[1])]
		};
	}

	return null;
};

const normalizeLocationDetails = (location = {}, fallbackLocation = {}) => {
	const source = location && typeof location === 'object' ? location : {};
	const fallback = fallbackLocation && typeof fallbackLocation === 'object' ? fallbackLocation : {};
	const sourceCoordinates = Array.isArray(source.coordinates) && source.coordinates.length === 2
		? [toNumber(source.coordinates[0]), toNumber(source.coordinates[1])]
		: [null, null];
	const fallbackCoordinates = Array.isArray(fallback.coordinates) && fallback.coordinates.length === 2
		? [toNumber(fallback.coordinates[0]), toNumber(fallback.coordinates[1])]
		: [null, null];

	const longitude = toNumber(source.lng ?? source.longitude ?? sourceCoordinates[0] ?? fallback.lng ?? fallback.longitude ?? fallbackCoordinates[0]);
	const latitude = toNumber(source.lat ?? source.latitude ?? sourceCoordinates[1] ?? fallback.lat ?? fallback.latitude ?? fallbackCoordinates[1]);

	if (longitude === null || latitude === null) {
		return null;
	}

	return {
		city: String(source.city ?? fallback.city ?? '').trim(),
		state: String(source.state ?? fallback.state ?? '').trim(),
		country: String(source.country ?? fallback.country ?? '').trim(),
		latitude,
		longitude,
		type: 'Point',
		coordinates: [longitude, latitude]
	};
};

const toRadians = (degrees) => (degrees * Math.PI) / 180;

const haversineDistanceKm = (from, to) => {
	const [lng1, lat1] = from;
	const [lng2, lat2] = to;
	const earthRadiusKm = 6371;

	const dLat = toRadians(lat2 - lat1);
	const dLng = toRadians(lng2 - lng1);

	const a =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;

	const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
	return earthRadiusKm * c;
};

module.exports = {
	parseCoordinates,
	getPointFromBodyOrUser,
	normalizeLocationDetails,
	haversineDistanceKm
};
