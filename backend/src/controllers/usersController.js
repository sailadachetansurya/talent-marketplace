const mongoose = require('mongoose');
const User = require('../models/User');
const Proposal = require('../models/Proposal');
const Skill = require('../models/Skill');
const {
  buildUserProfilePayload,
  normalizePortfolio,
  normalizePortfolioItem,
  normalizeStringArray,
  normalizeLocation,
  toTrimmedString
} = require('../utils/userProfile');

exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password').lean();
    return res.json({ user: buildUserProfilePayload(user) });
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

    const user = await User.findById(id)
      .select('name email role location verified portfolio skills createdAt')
      .lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({ user: buildUserProfilePayload(user) });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const name = toTrimmedString(req.body.name || req.body.username);
    const skills = normalizeStringArray(req.body.skills);
    const companyName = toTrimmedString(req.body.companyName);
    const experienceLevel = toTrimmedString(req.body.experienceLevel);
    const rating = Number(req.body.rating);
    const adminLevel = Number(req.body.adminLevel);
    const hasLocationInput = req.body.location && typeof req.body.location === 'object';
    const location = hasLocationInput ? normalizeLocation(req.body.location) : null;

    if (name) {
      user.name = name;
    }

    user.skills = skills;
    if (location) {
      user.location = {
        ...user.location,
        ...location
      };
    }
    user.roleProfile = {
      ...(user.roleProfile || {}),
      companyName: companyName || user.roleProfile?.companyName || '',
      experienceLevel: experienceLevel || user.roleProfile?.experienceLevel || '',
      rating: Number.isFinite(rating) ? rating : Number(user.roleProfile?.rating || 0),
      adminLevel: Number.isFinite(adminLevel) ? adminLevel : Number(user.roleProfile?.adminLevel || 1)
    };
    await user.save();

    return res.json({
      message: 'Profile updated',
      user: buildUserProfilePayload(user)
    });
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
      user: buildUserProfilePayload(user)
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
    const techStack = normalizeStringArray(req.body.techStack);
    const skills = normalizeStringArray(req.body.skills);
    const timeline = toTrimmedString(req.body.timeline);
    const details = toTrimmedString(req.body.details);
    const mediaUrl = toTrimmedString(req.body.imageUrl || req.body.mediaUrl);

    if (!projectName) {
      return res.status(400).json({ error: 'projectName is required' });
    }

    user.portfolio = normalizePortfolio(user.portfolio || []);
    user.portfolio.push({
      projectName,
      techStack,
      skills,
      timeline,
      details,
      mediaUrl
    });

    await user.save();

    return res.status(201).json({
      message: 'Portfolio item added',
      portfolio: user.portfolio,
      user: buildUserProfilePayload(user)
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

    return res.json({
      proposals: proposals.map((proposal) => ({
        ...proposal,
        proposalId: String(proposal._id)
      }))
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.updatePortfolioItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return res.status(400).json({ error: 'Invalid portfolio item id' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.portfolio = normalizePortfolio(user.portfolio || []);
    const index = user.portfolio.findIndex((item) => String(item._id) === String(itemId));
    if (index < 0) {
      return res.status(404).json({ error: 'Portfolio item not found' });
    }

    const normalized = normalizePortfolioItem({
      ...user.portfolio[index].toObject(),
      ...req.body
    });

    user.portfolio[index].projectName = normalized.projectName;
    user.portfolio[index].techStack = normalized.techStack;
    user.portfolio[index].skills = normalized.skills;
    user.portfolio[index].timeline = normalized.timeline;
    user.portfolio[index].details = normalized.details;
    user.portfolio[index].mediaUrl = normalized.mediaUrl;

    await user.save();

    return res.json({
      message: 'Portfolio item updated',
      portfolio: user.portfolio,
      user: buildUserProfilePayload(user)
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.addSkill = async (req, res) => {
  try {
    const skillName = toTrimmedString(req.body.skillName);
    const category = toTrimmedString(req.body.category) || 'general';
    const proficiencyLevel = toTrimmedString(req.body.proficiencyLevel) || 'intermediate';

    if (!skillName) {
      return res.status(400).json({ error: 'skillName is required' });
    }

    const skill = await Skill.findOneAndUpdate(
      { userId: req.user._id, skillName },
      { $set: { category, proficiencyLevel } },
      { new: true, upsert: true, runValidators: true }
    );

    const user = await User.findById(req.user._id);
    if (user) {
      user.skills = normalizeStringArray([...(user.skills || []), skillName]);
      await user.save();
    }

    return res.status(201).json({
      message: 'Skill added or updated',
      skill: {
        skillId: String(skill._id),
        skillName: skill.skillName,
        category: skill.category,
        proficiencyLevel: skill.proficiencyLevel
      }
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.updateSkillLevel = async (req, res) => {
  try {
    const { skillId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(skillId)) {
      return res.status(400).json({ error: 'Invalid skill id' });
    }

    const proficiencyLevel = toTrimmedString(req.body.level || req.body.proficiencyLevel);
    if (!proficiencyLevel) {
      return res.status(400).json({ error: 'level is required' });
    }

    const skill = await Skill.findOne({ _id: skillId, userId: req.user._id });
    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    skill.proficiencyLevel = proficiencyLevel;
    await skill.save();

    return res.json({
      message: 'Skill level updated',
      skill: {
        skillId: String(skill._id),
        skillName: skill.skillName,
        category: skill.category,
        proficiencyLevel: skill.proficiencyLevel
      }
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.checkMySchemaCompliance = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password').lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const payload = buildUserProfilePayload(user);
    const required = ['userId', 'name', 'email', 'role', 'location', 'verified', 'portfolio', 'proposals'];
    const missingFields = required.filter((field) => payload[field] === undefined || payload[field] === null);
    const location = payload.location || {};
    const locationRequired = ['latitude', 'longitude', 'city', 'state', 'country'];
    const missingLocationFields = locationRequired.filter((field) => location[field] === undefined || location[field] === null);

    return res.json({
      followsScheme: missingFields.length === 0 && missingLocationFields.length === 0,
      checks: {
        missingFields,
        missingLocationFields,
        hasClassOperations: {
          updateProfile: true,
          uploadPortfolio: true,
          viewProposals: true
        }
      },
      user: payload
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};