import { Router } from 'express';
import Mission from '../models/Mission.js';
import Application from '../models/Application.js';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import { protect, authorize } from '../middleware/auth.js';
import { releasePayment } from '../services/paymentService.js';
import { calculateCommission } from '../utils/commission.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { city, category } = req.query;
    const query = { status: 'open' };
    if (city) query.city = city;
    if (category) query.category = category;
    const missions = await Mission.find(query)
      .select('title description budget category city startDate endDate deadline status candidatesCount createdAt')
      .sort({ createdAt: -1 })
      .limit(60)
      .lean();
    res.json(missions);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize('client', 'company', 'admin'), async (req, res, next) => {
  try {
    if (!req.body.startDate || !req.body.endDate) {
      return res.status(400).json({ message: 'Date de début et date de fin requises' });
    }
    const mission = await Mission.create({
      ...req.body,
      client: req.user._id,
      commission: calculateCommission(req.body.budget)
    });
    res.status(201).json(mission);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const mission = await Mission.findById(req.params.id).populate('client selectedTalent', 'fullName city avatarUrl ratingAverage badges');
    if (!mission) return res.status(404).json({ message: 'Mission introuvable' });
    res.json(mission);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/apply', protect, authorize('student'), async (req, res, next) => {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission || mission.status !== 'open') return res.status(400).json({ message: 'Mission indisponible' });
    const application = await Application.create({
      mission: req.params.id,
      student: req.user._id,
      message: req.body.message,
      proposedPrice: req.body.proposedPrice
    });
    await Mission.findByIdAndUpdate(req.params.id, { $inc: { candidatesCount: 1 } });

    let conversation = await Conversation.findOne({
      mission: mission._id,
      participants: { $all: [mission.client, req.user._id], $size: 2 }
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [mission.client, req.user._id],
        mission: mission._id
      });
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      body: req.body.message,
      readBy: [req.user._id]
    });

    conversation.lastMessage = message._id;
    conversation.lastMessageAt = message.createdAt;
    await conversation.save();

    await Notification.create({
      user: mission.client,
      title: 'Nouvelle candidature',
      body: `Vous avez reçu une candidature pour ${mission.title}.`,
      type: 'mission'
    });

    res.status(201).json({ application, conversation, message });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/applications', protect, async (req, res, next) => {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission) return res.status(404).json({ message: 'Mission introuvable' });
    if (!mission.client.equals(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Accès refusé' });
    const applications = await Application.find({ mission: req.params.id }).populate('student', 'fullName city skills ratingAverage badges premiumPlan');
    res.json(applications);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/accept/:applicationId', protect, async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.applicationId);
    const mission = await Mission.findById(req.params.id);
    if (!mission || !application) return res.status(404).json({ message: 'Mission ou candidature introuvable' });
    if (!application.mission.equals(mission._id)) return res.status(400).json({ message: 'Candidature incompatible avec cette mission' });
    if (!mission.client.equals(req.user._id) && req.user.role !== 'admin') return res.status(403).json({ message: 'Accès refusé' });
    mission.selectedTalent = application.student;
    mission.status = 'assigned';
    mission.clientAcceptedAt = new Date();
    await mission.save();
    application.status = 'client_accepted';
    await application.save();
    let conv = await Conversation.findOne({ mission: mission._id, participants: { $all: [mission.client, application.student], $size: 2 } });
    if (!conv) {
      await Conversation.create({ participants: [mission.client, application.student], mission: mission._id });
    }
    await Notification.create({ user: application.student, title: 'Mission acceptée', body: mission.title, type: 'mission' });
    res.json({ mission, application });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/talent-confirm', protect, authorize('student'), async (req, res, next) => {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission) return res.status(404).json({ message: 'Mission introuvable' });
    if (!mission.selectedTalent?.equals(req.user._id)) return res.status(403).json({ message: 'Seul le talent sélectionné peut confirmer' });
    mission.talentAcceptedAt = new Date();
    mission.status = mission.paymentTransaction ? 'in_progress' : 'pending_payment';
    await mission.save();
    await Application.findOneAndUpdate({ mission: mission._id, student: req.user._id }, { status: 'talent_confirmed' });
    await Notification.create({ user: mission.client, title: 'Accord confirmé', body: `${req.user.fullName} a confirmé la mission.`, type: 'mission' });
    res.json(mission);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/complete', protect, async (req, res, next) => {
  try {
    const mission = await Mission.findById(req.params.id);
    if (!mission) return res.status(404).json({ message: 'Mission introuvable' });

    const isClient = mission.client.equals(req.user._id);
    const isTalent = mission.selectedTalent?.equals(req.user._id);
    if (!isClient && !isTalent && req.user.role !== 'admin') return res.status(403).json({ message: 'Accès refusé' });

    if (isClient || req.user.role === 'admin') mission.clientCompletedAt = new Date();
    if (isTalent || req.user.role === 'admin') mission.talentCompletedAt = new Date();
    if (mission.clientCompletedAt && mission.talentCompletedAt) mission.status = 'pending_release';
    await mission.save();

    let responseMission = mission;
    if (mission.clientCompletedAt && mission.talentCompletedAt && mission.paymentTransaction) {
      try {
        await releasePayment(mission.paymentTransaction, req.user._id);
        responseMission = await Mission.findById(req.params.id);
      } catch {
        // The payment will stay pending_release until an admin releases it or verification completes
      }
    }

    res.json(responseMission);
  } catch (error) {
    next(error);
  }
});

export default router;
