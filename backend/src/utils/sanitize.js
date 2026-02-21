const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toTrimmedString = (value) => (typeof value === 'string' ? value.trim() : '');

const normalizeEmail = (value) => {
	const normalized = toTrimmedString(value).toLowerCase();
	return EMAIL_PATTERN.test(normalized) ? normalized : null;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeSearchQuery = (value, maxLength = 100) => {
	const trimmed = toTrimmedString(value);
	return trimmed.slice(0, maxLength);
};

const normalizeSkillsInput = (skills) => {
	if (Array.isArray(skills)) {
		return skills
			.map((value) => toTrimmedString(value))
			.filter(Boolean);
	}

	if (typeof skills === 'string') {
		return skills
			.split(',')
			.map((value) => value.trim())
			.filter(Boolean);
	}

	return [];
};

module.exports = {
	toTrimmedString,
	normalizeEmail,
	escapeRegex,
	sanitizeSearchQuery,
	normalizeSkillsInput
};