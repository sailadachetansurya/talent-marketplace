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
	haversineDistanceKm
};
