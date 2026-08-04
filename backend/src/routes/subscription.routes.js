import { Router } from 'express';
import Subscription from '../models/Subscription.js';
import { protect, authorize } from '../middleware/auth.js';
import { createPayment } from '../services/paymentService.js';

const router = Router();

const plans = {
  bronze: { price: 2000, days: 30 },
  gold: { price: 5000, days: 30 }
};

router.post('/', protect, authorize('student', 'company'), async (req, res, next) => {
  try {
    const plan = plans[req.body.plan];
    if (!plan) return res.status(400).json({ message: 'Plan invalide' });

    const endsAt = new Date(Date.now() + plan.days * 24 * 60 * 60 * 1000);
    const subscription = await Subscription.create({ user: req.user._id, plan: req.body.plan, price: plan.price, endsAt });

    const payment = await createPayment({
      user: req.user._id,
      subscription: subscription._id,
      provider: req.body.provider || 'mtn_momo',
      type: 'subscription',
      amount: plan.price,
      paymentProof: req.body.paymentProof || {}
    });

    res.status(201).json({ subscription, payment });
  } catch (error) {
    next(error);
  }
});

router.get('/me', protect, async (req, res, next) => {
  try {
    const subscription = await Subscription.findOne({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(subscription);
  } catch (error) {
    next(error);
  }
});

export default router;
