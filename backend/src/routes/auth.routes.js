import { Router } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { z } from 'zod';
import User from '../models/User.js';
import { sendEmail, emailTemplates } from '../services/emailService.js';

const router = Router();

const registerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phoneWhatsApp: z.string().min(6),
  password: z.string().min(8),
  role: z.enum(['student', 'client', 'company']),
  city: z.enum(['Brazzaville', 'Pointe-Noire']),
  educationLevel: z.string().optional(),
  studyField: z.string().optional(),
  skills: z.array(z.string()).optional(),
  bio: z.string().optional()
});

const adminBootstrapSchema = registerSchema.omit({ role: true }).extend({
  setupCode: z.string()
});

router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const exists = await User.findOne({ email: data.email });
    if (exists) return res.status(409).json({ message: 'Email déjà utilisé' });

    const user = await User.create({
      ...data,
      passwordHash: await User.hashPassword(data.password),
      badges: data.role === 'student' ? ['Nouveau talent'] : []
    });

    const template = emailTemplates.welcome(user.fullName);
    await sendEmail({ to: user.email, ...template });
    res.status(201).json({ user: sanitize(user), token: sign(user) });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Identifiants invalides' });
    }
    res.json({ user: sanitize(user), token: sign(user) });
  } catch (error) {
    next(error);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (user) {
      const token = user.createPasswordResetToken();
      await user.save();
      const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${token}`;
      await sendEmail({ to: user.email, ...emailTemplates.passwordReset(link) });
    }
    res.json({ message: 'Si ce compte existe, un email de récupération a été envoyé.' });
  } catch (error) {
    next(error);
  }
});

router.post('/reset-password/:token', async (req, res, next) => {
  try {
    const password = z.string().min(8).parse(req.body.password);
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() }
    });
    if (!user) return res.status(400).json({ message: 'Lien invalide ou expiré' });

    user.passwordHash = await User.hashPassword(password);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    res.json({ message: 'Mot de passe mis à jour' });
  } catch (error) {
    next(error);
  }
});

router.post('/bootstrap-admin', async (req, res, next) => {
  try {
    if (!process.env.ADMIN_SETUP_CODE || req.body.setupCode !== process.env.ADMIN_SETUP_CODE) {
      return res.status(403).json({ message: 'Code admin invalide' });
    }

    const adminCount = await User.countDocuments({ role: 'admin' });
    if (adminCount > 0) return res.status(409).json({ message: 'Un administrateur existe déjà' });

    const data = adminBootstrapSchema.parse(req.body);

    const user = await User.create({
      ...data,
      role: 'admin',
      passwordHash: await User.hashPassword(data.password),
      badges: ['Administrateur'],
      isVerified: true
    });

    res.status(201).json({ user: sanitize(user), token: sign(user) });
  } catch (error) {
    next(error);
  }
});

function sign(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}

function sanitize(user) {
  const json = user.toObject();
  delete json.passwordHash;
  return json;
}

export default router;
