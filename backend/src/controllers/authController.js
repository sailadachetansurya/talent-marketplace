const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { parseCoordinates } = require('../utils/geoHelpers');
const { normalizeEmail } = require('../utils/sanitize');
const { buildUserProfilePayload, toTrimmedString, normalizeLocation } = require('../utils/userProfile');

const getToken = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      location,
      role,
      companyName,
      adminLevel,
      experienceLevel,
      rating
    } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!name || !normalizedEmail || !password) {
      return res.status(400).json({ error: 'name, email, and password are required' });
    }

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Prepare location data
    let locationData = normalizeLocation({});
    
    if (location) {
      // Check if it's the new format (country, state, city)
      if (location.country || location.state || location.city) {
        locationData = normalizeLocation(location);
      } else {
        // Legacy format with lat/lng coordinates
        const coordinates = parseCoordinates(location);
        if (coordinates) {
          locationData = normalizeLocation({
            ...location,
            longitude: coordinates[0],
            latitude: coordinates[1],
            coordinates
          });
        }
      }
    }

    const user = new User({
      name,
      email: normalizedEmail,
      password,
      role: ['client', 'talent'].includes(role) ? role : 'client',
      location: locationData,
      roleProfile: {
        adminLevel: Number(adminLevel || 1),
        companyName: toTrimmedString(companyName),
        experienceLevel: toTrimmedString(experienceLevel),
        rating: Number(rating || 0)
      }
    });

    await user.save();

    const token = getToken(user._id);
    return res.status(201).json({
      token,
      user: buildUserProfilePayload(user)
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || typeof password !== 'string') {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = getToken(user._id);
    return res.json({
      token,
      user: buildUserProfilePayload(user)
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};
