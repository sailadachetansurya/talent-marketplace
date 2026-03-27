const mongoose = require('mongoose');
const User = require('../models/User');
const Proposal = require('../models/Proposal');

const toTrimmedString = (value) => (typeof value === 'string' ? value.trim() : '');

const normalizeTechStack = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => toTrimmedString(item)).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

const normalizeLegacyPortfolio = (portfolio = []) => portfolio.map((item) => {
  if (typeof item === 'string') {
    return {
      projectName: 'Legacy Portfolio Item',
      techStack: [],
      timeline: '',
      details: '',
      mediaUrl: item
    };
  }
  return item;
});

exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password').lean();
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getProfileById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid user id' });
    }

    const user = await User.findById(id).select('name role location verified portfolio createdAt').lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.verifyUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid user id' });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.verified = true;
    await user.save();

    return res.json({
      message: 'User verified',
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        verified: user.verified,
        portfolio: user.portfolio || []
      }
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.uploadPortfolio = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const projectName = toTrimmedString(req.body.projectName);
    const techStack = normalizeTechStack(req.body.techStack);
    const timeline = toTrimmedString(req.body.timeline);
    const details = toTrimmedString(req.body.details);
    const mediaUrl = toTrimmedString(req.body.imageUrl || req.body.mediaUrl);

    if (!projectName) {
      return res.status(400).json({ error: 'projectName is required' });
    }

    user.portfolio = normalizeLegacyPortfolio(user.portfolio || []);
    user.portfolio.push({
      projectName,
      techStack,
      timeline,
      details,
      mediaUrl
    });

    await user.save();

    return res.status(201).json({
      message: 'Portfolio item added',
      portfolio: user.portfolio
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.getMyProposals = async (req, res) => {
  try {
    const proposals = await Proposal.find({ talentId: req.user._id })
      .populate('projectId', 'title description budget deadline status')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ proposals });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};