const mongoose = require('mongoose');

const proposalSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  talentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pitch: { type: String, required: true, trim: true },
  rate: { type: Number, required: true, min: 0 },
  portfolio: [{ type: String }],
  status: {
    type: String,
    enum: ['submitted', 'assigned', 'rejected'],
    default: 'submitted'
  }
}, { timestamps: true });

proposalSchema.index({ projectId: 1 });
proposalSchema.index({ projectId: 1, talentId: 1 }, { unique: true });

proposalSchema.virtual('proposalId').get(function getProposalId() {
  return this._id.toString();
});

module.exports = mongoose.model('Proposal', proposalSchema);