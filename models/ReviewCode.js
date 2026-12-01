const mongoose = require('mongoose');

const ReviewCodeSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  note: { type: String, default: '', trim: true, maxlength: 100 }, // اسم العميل أو ملاحظة ليكي
  isUsed: { type: Boolean, default: false },
  usedAt: { type: Date, default: null },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } // 30 يوم
}, { timestamps: true });

module.exports = mongoose.model('ReviewCode', ReviewCodeSchema);