import { Router } from 'express';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { emailTemplates, sendEmail } from '../services/emailService.js';

const router = Router();
router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const query = req.user.role === 'admin' ? {} : { participants: req.user._id };
    const conversations = await Conversation.find(query)
      .populate('participants', 'fullName avatarUrl role city')
      .populate('mission', 'title status budget')
      .populate({ path: 'lastMessage', select: 'body sender createdAt' })
      .sort({ lastMessageAt: -1, updatedAt: -1 })
      .limit(100);
    res.json(conversations);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const participantIds = Array.from(new Set([String(req.user._id), ...(req.body.participantIds || []).map(String)]));
    if (participantIds.length < 2) return res.status(400).json({ message: 'Au moins deux participants sont requis' });

    let conversation = await Conversation.findOne({
      mission: req.body.mission || null,
      participants: { $all: participantIds, $size: participantIds.length }
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: participantIds,
        mission: req.body.mission || undefined
      });
    }

    res.status(201).json(await conversation.populate('participants', 'fullName avatarUrl role city'));
  } catch (error) {
    next(error);
  }
});

router.get('/:id/messages', async (req, res, next) => {
  try {
    const conversation = await getAllowedConversation(req.params.id, req.user);
    if (!conversation) return res.status(404).json({ message: 'Conversation introuvable' });

    await Message.updateMany(
      { conversation: conversation._id, readBy: { $ne: req.user._id } },
      { $addToSet: { readBy: req.user._id } }
    );

    const messages = await Message.find({ conversation: conversation._id })
      .populate('sender', 'fullName avatarUrl role')
      .sort({ createdAt: 1 })
      .limit(200);
    res.json(messages);
  } catch (error) {
    next(error);
  }
});

router.post('/:id/messages', async (req, res, next) => {
  try {
    const conversation = await getAllowedConversation(req.params.id, req.user);
    if (!conversation) return res.status(404).json({ message: 'Conversation introuvable' });
    if (!req.body.body || req.body.body.trim().length < 1) return res.status(400).json({ message: 'Message vide' });

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      body: req.body.body,
      readBy: [req.user._id]
    });

    conversation.lastMessage = message._id;
    conversation.lastMessageAt = message.createdAt;
    await conversation.save();

    const recipients = conversation.participants.filter((id) => !id.equals(req.user._id));
    await Notification.insertMany(recipients.map((user) => ({
      user,
      title: 'Nouveau message',
      body: `${req.user.fullName} vous a envoyé un message.`,
      type: 'system'
    })));

    const users = await User.find({ _id: { $in: recipients } }).select('email');
    await Promise.all(users.filter((user) => user.email).map((user) => (
      sendEmail({ to: user.email, ...emailTemplates.newMessage(req.user.fullName) })
    )));

    res.status(201).json(await message.populate('sender', 'fullName avatarUrl role'));
  } catch (error) {
    next(error);
  }
});

async function getAllowedConversation(id, user) {
  const conversation = await Conversation.findById(id);
  if (!conversation) return null;
  if (user.role === 'admin') return conversation;
  return conversation.participants.some((participant) => participant.equals(user._id)) ? conversation : null;
}

export default router;
