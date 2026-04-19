const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const portfolioItemSchema = new mongoose.Schema({
  projectName: { type: String, required: true, trim: true },
  techStack: [{ type: String, trim: true }],
  skills: [{ type: String, trim: true }],
  timeline: { type: String, trim: true, default: '' },
  details: { type: String, trim: true, default: '' },
  mediaUrl: { type: String, trim: true, default: '' }
}, { _id: true, timestamps: true });

const roleProfileSchema = new mongoose.Schema({
  adminLevel: { type: Number, default: 1, min: 1 },
  companyName: { type: String, trim: true, default: '' },
  experienceLevel: { type: String, trim: true, default: '' },
  rating: { type: Number, default: 0, min: 0, max: 5 }
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['client', 'talent', 'admin'], default: 'client' },
  location: {
    country: { type: String, default: '' },
    state: { type: String, default: '' },
    city: { type: String, default: '' },
    latitude: { type: Number, default: 0 },
    longitude: { type: Number, default: 0 },
    // Legacy coordinate fields kept for backward compatibility
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] } // [lng, lat]
  },
  verified: { type: Boolean, default: false },
  skills: [{ type: String, trim: true }],
  roleProfile: { type: roleProfileSchema, default: () => ({}) },
  portfolio: [portfolioItemSchema],
  proposals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Proposal' }]
}, { timestamps: true });

userSchema.index({ location: '2dsphere' });
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.virtual('userId').get(function getUserId() {
  return this._id.toString();
});

module.exports = mongoose.model('User', userSchema);
