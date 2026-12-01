const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 50 },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxlength: 500 },
  isVerified: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: false }
}, { timestamps: true });

ReviewSchema.index({ isApproved: 1, createdAt: -1 });

module.exports = mongoose.model('Review', ReviewSchema);