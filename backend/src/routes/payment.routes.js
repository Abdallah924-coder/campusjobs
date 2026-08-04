import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { createPayment, rejectPayment, releasePayment, verifyPayment } from '../services/paymentService.js';

const router = Router();

router.post('/', protect, async (req, res, next) => {
  try {
    const result = await createPayment({ ...req.body, user: req.user._id });
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/verify', protect, async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Accès admin requis' });
    res.json(await verifyPayment(req.params.id, req.user._id, req.body.note));
  } catch (error) {
    next(error);
  }
});

router.post('/:id/reject', protect, authorize('admin'), async (req, res, next) => {
  try {
    res.json(await rejectPayment(req.params.id, req.user._id, req.body.reason));
  } catch (error) {
    next(error);
  }
});

router.post('/:id/release', protect, authorize('admin'), async (req, res, next) => {
  try {
    res.json(await releasePayment(req.params.id, req.user._id));
  } catch (error) {
    next(error);
  }
});

export default router;
