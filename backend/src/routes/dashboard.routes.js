import { Router } from 'express';
import Application from '../models/Application.js';
import Conversation from '../models/Conversation.js';
import Mission from '../models/Mission.js';
import Notification from '../models/Notification.js';
import Transaction from '../models/Transaction.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/me', async (req, res, next) => {
  try {
    if (req.user.role === 'student') {
      return res.json(await getStudentDashboard(req.user));
    }

    if (req.user.role === 'client' || req.user.role === 'company') {
      return res.json(await getClientDashboard(req.user));
    }

    res.json(await getAdminSnapshot());
  } catch (error) {
    next(error);
  }
});

async function getStudentDashboard(user) {
  const [applications, assignedMissions, transactions, conversations, notifications] = await Promise.all([
    Application.find({ student: user._id }).populate('mission', 'title budget status city category').sort({ createdAt: -1 }).limit(10),
    Mission.find({ selectedTalent: user._id }).populate('client', 'fullName').sort({ updatedAt: -1 }).limit(10),
    Transaction.find({ user: user._id }).populate('mission', 'title commission').sort({ createdAt: -1 }).limit(10),
    Conversation.find({ participants: user._id }).populate('mission', 'title').populate('lastMessage', 'body createdAt').sort({ lastMessageAt: -1 }).limit(5),
    Notification.find({ user: user._id }).sort({ createdAt: -1 }).limit(10)
  ]);

  const completed = assignedMissions.filter((mission) => mission.status === 'completed');
  const estimatedEarnings = completed.reduce((total, mission) => total + (mission.commission?.talentNetAmount || 0), 0);

  return {
    role: 'student',
    stats: [
      { label: 'Candidatures', value: applications.length },
      { label: 'Missions gagnées', value: assignedMissions.length },
      { label: 'Missions terminées', value: completed.length },
      { label: 'Revenus estimés', value: `${estimatedEarnings.toLocaleString('fr-FR')} FCFA` }
    ],
    applications,
    missions: assignedMissions,
    transactions,
    conversations,
    notifications,
    timeline: buildTimeline({ applications, missions: assignedMissions, transactions, conversations, notifications })
  };
}

async function getClientDashboard(user) {
  const [missions, transactions, conversations, notifications] = await Promise.all([
    Mission.find({ client: user._id }).populate('selectedTalent', 'fullName').sort({ createdAt: -1 }).limit(20),
    Transaction.find({ user: user._id }).populate('mission', 'title commission').sort({ createdAt: -1 }).limit(10),
    Conversation.find({ participants: user._id }).populate('mission', 'title').populate('lastMessage', 'body createdAt').sort({ lastMessageAt: -1 }).limit(5),
    Notification.find({ user: user._id }).sort({ createdAt: -1 }).limit(10)
  ]);

  const completed = missions.filter((mission) => mission.status === 'completed');
  const totalSpent = missions.reduce((total, mission) => total + (mission.budget || 0), 0);

  return {
    role: user.role,
    stats: [
      { label: 'Missions publiées', value: missions.length },
      { label: 'Missions terminées', value: completed.length },
      { label: 'Candidatures reçues', value: missions.reduce((total, mission) => total + mission.candidatesCount, 0) },
      { label: 'Budget engagé', value: `${totalSpent.toLocaleString('fr-FR')} FCFA` }
    ],
    missions,
    transactions,
    conversations,
    notifications,
    timeline: buildTimeline({ missions, transactions, conversations, notifications })
  };
}

async function getAdminSnapshot() {
  const [missions, transactions, conversations, notifications] = await Promise.all([
    Mission.find().sort({ createdAt: -1 }).limit(20),
    Transaction.find().populate('user', 'fullName email').populate('mission', 'title commission').sort({ createdAt: -1 }).limit(20),
    Conversation.find().populate('participants', 'fullName role').populate('mission', 'title').sort({ updatedAt: -1 }).limit(10),
    Notification.find().sort({ createdAt: -1 }).limit(10)
  ]);

  return {
    role: 'admin',
    stats: [
      { label: 'Missions récentes', value: missions.length },
      { label: 'Paiements à vérifier', value: transactions.filter((tx) => tx.status === 'pending_review').length },
      { label: 'Paiements validés', value: transactions.filter((tx) => tx.status === 'verified').length },
      { label: 'Conversations', value: conversations.length }
    ],
    missions,
    transactions,
    conversations,
    notifications,
    timeline: buildTimeline({ missions, transactions, conversations, notifications })
  };
}

function buildTimeline({ applications = [], missions = [], transactions = [], conversations = [], notifications = [] }) {
  return [
    ...applications.map((item) => ({ type: 'application', title: 'Candidature envoyée', body: item.mission?.title || 'Mission', createdAt: item.createdAt })),
    ...missions.map((item) => ({ type: 'mission', title: `Mission ${item.status}`, body: item.title, createdAt: item.updatedAt || item.createdAt })),
    ...transactions.map((item) => ({ type: 'payment', title: `Paiement ${item.status}`, body: `${item.amount.toLocaleString('fr-FR')} ${item.currency}`, createdAt: item.updatedAt || item.createdAt })),
    ...conversations.map((item) => ({ type: 'message', title: 'Conversation', body: item.lastMessage?.body || item.mission?.title || 'Message', createdAt: item.lastMessageAt || item.updatedAt })),
    ...notifications.map((item) => ({ type: item.type, title: item.title, body: item.body, createdAt: item.createdAt }))
  ]
    .filter((item) => item.createdAt)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 20);
}

export default router;
