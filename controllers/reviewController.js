const crypto = require('crypto');
const Review = require('../models/Review');
const ReviewCode = require('../models/ReviewCode');

// حروف واضحة من غير 0/O و1/I عشان العميل ميغلطش في الكتابة
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeCode = () => {
  const bytes = crypto.randomBytes(6);
  let out = '';
  for (let i = 0; i < 6; i++) out += CHARS[bytes[i] % CHARS.length];
  return `R-${out}`;
};

/* ============ عام ============ */

exports.getApproved = async (req, res, next) => {
  try {
    const reviews = await Review.find({ isApproved: true })
      .select('name rating comment isVerified createdAt')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, rating, comment, code, website } = req.body;

    // honeypot
    if (website) return res.json({ success: true });

    let isVerified = false;
    const cleanCode = (code || '').trim().toUpperCase();

    if (cleanCode) {
      // تحويل ذري: الكود يتحرق مرة واحدة بس حتى لو جه طلبين مع بعض
      const claimed = await ReviewCode.findOneAndUpdate(
        { code: cleanCode, isUsed: false, expiresAt: { $gt: new Date() } },
        { isUsed: true, usedAt: new Date() },
        { new: true }
      );

      if (!claimed) {
        return res.status(400).json({
          success: false,
          message: 'الكود غير صحيح أو مستخدم أو منتهي'
        });
      }
      isVerified = true;
    }

    try {
      await Review.create({
        name,
        rating: Number(rating),
        comment,
        isVerified,
        isApproved: false
      });
    } catch (err) {
      // لو الريفيو فشل (مثلاً validation)، نرجّع الكود عشان العميل ميخسرش كوده
      if (isVerified) {
        await ReviewCode.findOneAndUpdate(
          { code: cleanCode },
          { isUsed: false, usedAt: null }
        );
      }
      throw err;
    }

    res.status(201).json({
      success: true,
      message: 'شكراً لك! ريفيوك هيظهر بعد المراجعة',
      verified: isVerified
    });
  } catch (err) {
    next(err);
  }
};

/* ============ أدمن: ريفيوهات ============ */

exports.getAllAdmin = async (req, res, next) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (err) {
    next(err);
  }
};

exports.setApproval = async (req, res, next) => {
  try {
    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved: Boolean(req.body.isApproved) },
      { new: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    next(err);
  }
};

/* ============ أدمن: أكواد ============ */

exports.getCodes = async (req, res, next) => {
  try {
    const codes = await ReviewCode.find().sort({ createdAt: -1 });
    res.json({ success: true, data: codes });
  } catch (err) {
    next(err);
  }
};

exports.generateCode = async (req, res, next) => {
  try {
    const note = (req.body.note || '').toString().slice(0, 100);

    // نحاول كذا مرة لو حصل تكرار نادر
    for (let i = 0; i < 5; i++) {
      try {
        const created = await ReviewCode.create({ code: makeCode(), note });
        return res.status(201).json({ success: true, data: created });
      } catch (err) {
        if (err.code !== 11000) throw err;
      }
    }
    res.status(500).json({ success: false, message: 'تعذر توليد كود، جرب تاني' });
  } catch (err) {
    next(err);
  }
};

exports.deleteCode = async (req, res, next) => {
  try {
    await ReviewCode.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Code deleted' });
  } catch (err) {
    next(err);
  }
};