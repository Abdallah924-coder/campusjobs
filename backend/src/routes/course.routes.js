import { Router } from 'express';
import Course from '../models/Course.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const query = req.query.city ? { city: req.query.city, status: 'active' } : { status: 'active' };
    const courses = await Course.find(query).populate('teacher', 'fullName avatarUrl ratingAverage badges city');
    res.json(courses);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize('student', 'admin'), async (req, res, next) => {
  try {
    const course = await Course.create({ ...req.body, teacher: req.user._id });
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
});

export default router;
