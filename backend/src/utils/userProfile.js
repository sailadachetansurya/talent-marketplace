const toTrimmedString = (value) => (typeof value === 'string' ? value.trim() : '');

const normalizeStringArray = (value) => {
  if (Array.isArray(value)) {
    return [...new Set(value.map((item) => toTrimmedString(item)).filter(Boolean))];
  }

  if (typeof value === 'string') {
    return [...new Set(value.split(',').map((item) => item.trim()).filter(Boolean))];
  }

  return [];
};

const normalizePortfolioItem = (item) => {
  if (typeof item === 'string') {
    return {
      projectName: 'Legacy Portfolio Item',
      techStack: [],
      skills: [],
      timeline: '',
      details: '',
      mediaUrl: item
    };
  }

  return {
    projectName: toTrimmedString(item?.projectName) || 'Untitled Project',
    techStack: normalizeStringArray(item?.techStack),
    skills: normalizeStringArray(item?.skills),
    timeline: toTrimmedString(item?.timeline),
    details: toTrimmedString(item?.details),
    mediaUrl: toTrimmedString(item?.mediaUrl || item?.imageUrl)
  };
};

const normalizePortfolio = (portfolio = []) => (
  Array.isArray(portfolio) ? portfolio.map(normalizePortfolioItem) : []
);

const flattenUnique = (...collections) => [
  ...new Set(
    collections
      .flat()
      .map((item) => toTrimmedString(item))
      .filter(Boolean)
  )
];

const normalizeLocation = (location = {}) => {
  const coordinates = Array.isArray(location.coordinates) && location.coordinates.length === 2
    ? [Number(location.coordinates[0]) || 0, Number(location.coordinates[1]) || 0]
    : [0, 0];

  const longitude = Number.isFinite(Number(location.longitude)) ? Number(location.longitude) : coordinates[0];
  const latitude = Number.isFinite(Number(location.latitude)) ? Number(location.latitude) : coordinates[1];

  return {
    city: toTrimmedString(location.city),
    state: toTrimmedString(location.state),
    country: toTrimmedString(location.country),
    latitude,
    longitude,
    type: 'Point',
    coordinates: [longitude, latitude]
  };
};

const buildUserProfilePayload = (user) => {
  const portfolio = normalizePortfolio(user?.portfolio || []);
  const storedSkills = normalizeStringArray(user?.skills);
  const portfolioSkills = flattenUnique(...portfolio.map((item) => item.skills || []));
  const techStack = flattenUnique(...portfolio.map((item) => item.techStack || []));
  const skills = flattenUnique(storedSkills, portfolioSkills, techStack);
  const username = toTrimmedString(user?.name || user?.username);
  const email = toTrimmedString(user?.email);
  const role = user?.role || 'client';
  const verified = Boolean(user?.verified);
  const normalizedLocation = normalizeLocation(user?.location || {});
  const roleProfile = user?.roleProfile || {};

  return {
    id: user?._id?.toString?.() || user?.id || '',
    userId: user?._id?.toString?.() || user?.id || '',
    name: username,
    username,
    email,
    role,
    adminLevel: Number(roleProfile.adminLevel || 1),
    companyName: toTrimmedString(roleProfile.companyName),
    experienceLevel: toTrimmedString(roleProfile.experienceLevel),
    rating: Number(roleProfile.rating || 0),
    verified,
    location: normalizedLocation,
    createdAt: user?.createdAt,
    skills,
    techStack,
    portfolio,
    proposals: Array.isArray(user?.proposals) ? user.proposals : [],
    portfolioCount: portfolio.length,
    profile: {
      username,
      credentials: [
        email ? `Email: ${email}` : null,
        role ? `Role: ${role}` : null,
        verified ? 'Verified' : 'Not verified'
      ].filter(Boolean),
      location: normalizedLocation,
      skills,
      techStack,
      portfolioCount: portfolio.length
    }
  };
};

module.exports = {
  toTrimmedString,
  normalizeStringArray,
  normalizePortfolioItem,
  normalizePortfolio,
  normalizeLocation,
  buildUserProfilePayload
};