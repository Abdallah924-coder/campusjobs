import { Router } from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/talents', async (req, res, next) => {
  try {
    const { city, skill } = req.query;
    const query = { role: 'student', status: 'active' };
    if (city) query.city = city;
    if (skill) query.skills = skill;
    const talents = await User.find(query)
      .select('-passwordHash')
      .sort({ premiumRank: -1, isVerified: -1, ratingAverage: -1, completedMissions: -1, createdAt: -1 })
      .limit(50);
    res.json(talents);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ message: 'Profil introuvable' });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

router.patch('/me', protect, async (req, res, next) => {
  try {
    const blocked = ['passwordHash', 'role', 'status'];
    blocked.forEach((key) => delete req.body[key]);
    const user = await User.findByIdAndUpdate(req.user._id, req.body, { new: true }).select('-passwordHash');
    res.json(user);
  } catch (error) {
    next(error);
  }
});

export default router;
