const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { parseCoordinates } = require('../utils/geoHelpers');

const getToken = (userId) => jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  try {
    const { name, email, password, location } = req.body; // role removed from required fields

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'name, email, and password are required' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Prepare location data
    let locationData = { type: 'Point', coordinates: [0, 0] };
    
    if (location) {
      // Check if it's the new format (country, state, city)
      if (location.country || location.state || location.city) {
        locationData = {
          country: location.country || '',
          state: location.state || '',
          city: location.city || '',
          type: 'Point',
          coordinates: [0, 0]
        };
      } else {
        // Legacy format with lat/lng coordinates
        const coordinates = parseCoordinates(location);
        if (coordinates) {
          locationData = { type: 'Point', coordinates };
        }
      }
    }

    const user = new User({
      name,
      email,
      password,
      // role: role || 'client', // Commented out - using default from model
      location: locationData
    });

    await user.save();

    const token = getToken(user._id);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        location: user.location
      }
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = getToken(user._id);
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        location: user.location
      }
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};
