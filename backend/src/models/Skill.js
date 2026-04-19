const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  skillName: { type: String, required: true, trim: true },
  category: { type: String, trim: true, default: 'general' },
  proficiencyLevel: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    default: 'intermediate'
  }
}, { timestamps: true });

skillSchema.index({ userId: 1, skillName: 1 }, { unique: true });

skillSchema.virtual('skillId').get(function getSkillId() {
  return this._id.toString();
});

module.exports = mongoose.model('Skill', skillSchema);