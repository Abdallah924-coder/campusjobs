import { Router } from 'express';
import Review from '../models/Review.js';
import User from '../models/User.js';
import Mission from '../models/Mission.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, async (req, res, next) => {
  try {
    const mission = await Mission.findById(req.body.mission);
    if (!mission || mission.status !== 'completed') return res.status(400).json({ message: 'Mission non terminée' });

    const review = await Review.create({
      mission: req.body.mission,
      reviewer: req.user._id,
      reviewedUser: req.body.reviewedUser,
      rating: req.body.rating,
      comment: req.body.comment
    });

    const stats = await Review.aggregate([
      { $match: { reviewedUser: review.reviewedUser } },
      { $group: { _id: '$reviewedUser', average: { $avg: '$rating' }, count: { $sum: 1 } } }
    ]);

    if (stats[0]) {
      const update = {
        ratingAverage: Number(stats[0].average.toFixed(2)),
        ratingCount: stats[0].count
      };
      if (stats[0].average >= 4.5) update.$addToSet = { badges: 'Confiance' };
      await User.findByIdAndUpdate(review.reviewedUser, update);
    }

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
});

router.get('/user/:userId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewedUser: req.params.userId }).populate('reviewer', 'fullName avatarUrl').sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    next(error);
  }
});

export default router;
