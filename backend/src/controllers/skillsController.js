const mongoose = require('mongoose');
const Skill = require('../models/Skill');
const { toTrimmedString } = require('../utils/userProfile');

exports.getMySkills = async (req, res) => {
  try {
    const skills = await Skill.find({ userId: req.user._id }).sort({ skillName: 1 }).lean();
    return res.json({
      skills: skills.map((skill) => ({
        skillId: String(skill._id),
        skillName: skill.skillName,
        category: skill.category,
        proficiencyLevel: skill.proficiencyLevel
      }))
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.createOrUpdateSkill = async (req, res) => {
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

    return res.status(201).json({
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

    const level = toTrimmedString(req.body.level || req.body.proficiencyLevel);
    if (!level) {
      return res.status(400).json({ error: 'level is required' });
    }

    const skill = await Skill.findOne({ _id: skillId, userId: req.user._id });
    if (!skill) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    skill.proficiencyLevel = level;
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
