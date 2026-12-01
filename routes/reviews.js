const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const ctrl = require('../controllers/reviewController');
const adminAuth = require('../middleware/adminAuth');

// limiter على الإرسال (حماية من السبام وتخمين الأكواد)
const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'محاولات كتير، جرب بعد ساعة' }
});

// عام
router.get('/', ctrl.getApproved);
router.post('/', createLimiter, ctrl.create);

// أدمن: أكواد (قبل /:id عشان ميتلخبطوش)
router.get('/admin/codes', adminAuth, ctrl.getCodes);
router.post('/admin/codes', adminAuth, ctrl.generateCode);
router.delete('/admin/codes/:id', adminAuth, ctrl.deleteCode);

// أدمن: ريفيوهات
router.get('/admin/all', adminAuth, ctrl.getAllAdmin);
router.patch('/:id/approve', adminAuth, ctrl.setApproval);
router.delete('/:id', adminAuth, ctrl.remove);

module.exports = router;