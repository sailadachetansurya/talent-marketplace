const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  skills: [{ type: String }],
  budget: { type: Number, required: true },
  deadline: { type: Date, required: true },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true }
  },
  status: { type: String, enum: ['open', 'accepted', 'assigned', 'completed'], default: 'open' },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTalentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  proposals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Proposal' }]
}, { timestamps: true });

projectSchema.index({ location: '2dsphere' });
projectSchema.index({ skills: 1 });

projectSchema.virtual('projectId').get(function getProjectId() {
  return this._id.toString();
});

module.exports = mongoose.model('Project', projectSchema);
