import { Router } from 'express';
import User from '../models/User.js';
import Mission from '../models/Mission.js';
import Transaction from '../models/Transaction.js';
import Subscription from '../models/Subscription.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect, authorize('admin'));

router.get('/stats', async (_req, res, next) => {
  try {
    const [students, clients, completedMissions, revenue] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: { $in: ['client', 'company'] } }),
      Mission.countDocuments({ status: 'completed' }),
      Mission.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$commission.platformFee' } } }])
    ]);
    res.json({ students, clients, completedMissions, platformRevenue: revenue[0]?.total || 0 });
  } catch (error) {
    next(error);
  }
});

router.get('/users', async (_req, res, next) => {
  try {
    res.json(await User.find().select('-passwordHash').sort({ createdAt: -1 }).limit(200));
  } catch (error) {
    next(error);
  }
});

router.patch('/users/:id/ban', async (req, res, next) => {
  try {
    res.json(await User.findByIdAndUpdate(req.params.id, { status: 'banned' }, { new: true }).select('-passwordHash'));
  } catch (error) {
    next(error);
  }
});

router.patch('/users/:id/verify', async (req, res, next) => {
  try {
    res.json(await User.findByIdAndUpdate(req.params.id, { isVerified: true, $addToSet: { badges: 'Vérifié' } }, { new: true }).select('-passwordHash'));
  } catch (error) {
    next(error);
  }
});

router.get('/missions', async (_req, res, next) => {
  try {
    res.json(await Mission.find().populate('client selectedTalent', 'fullName city').sort({ createdAt: -1 }).limit(200));
  } catch (error) {
    next(error);
  }
});

router.get('/payments', async (_req, res, next) => {
  try {
    res.json(await Transaction.find()
      .populate('user', 'fullName email phoneWhatsApp')
      .populate('mission', 'title budget commission status selectedTalent')
      .populate('subscription', 'plan price status endsAt')
      .sort({ createdAt: -1 })
      .limit(200));
  } catch (error) {
    next(error);
  }
});

router.get('/subscriptions', async (_req, res, next) => {
  try {
    res.json(await Subscription.find().populate('user', 'fullName email premiumPlan premiumRank').sort({ createdAt: -1 }).limit(200));
  } catch (error) {
    next(error);
  }
});

export default router;
