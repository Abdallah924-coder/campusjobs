import Transaction from '../models/Transaction.js';
import Subscription from '../models/Subscription.js';
import Mission from '../models/Mission.js';
import User from '../models/User.js';
import { emailTemplates, notifyAdmin, sendEmail } from './emailService.js';
import { calculateCommission } from '../utils/commission.js';

export async function createPayment({ user, mission, subscription, provider, type, amount, currency = 'XAF', paymentProof = {}, metadata = {} }) {
  const transaction = await Transaction.create({
    user,
    mission,
    subscription,
    provider,
    type,
    amount,
    currency,
    paymentProof,
    metadata,
    externalReference: `CJC-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
  });

  const payer = await User.findById(user).select('fullName email');
  const adminTemplate = emailTemplates.adminPaymentPending(transaction.externalReference, transaction.amount);
  await notifyAdmin({
    ...adminTemplate,
    html: `${adminTemplate.html}<p>Utilisateur: ${payer?.fullName || 'Inconnu'} (${payer?.email || 'email inconnu'}).</p><p>Méthode: ${provider}.</p>`
  });

  if (payer?.email) {
    await sendEmail({ to: payer.email, ...emailTemplates.paymentPending(transaction.externalReference, transaction.amount) });
  }

  return {
    transaction,
    instructions: buildPaymentInstructions(provider, transaction)
  };
}

export async function verifyPayment(transactionId, adminUserId, verificationNote = '') {
  const transaction = await Transaction.findById(transactionId).populate('subscription');
  if (!transaction) throw new Error('Transaction introuvable');

  transaction.status = 'verified';
  transaction.verifiedBy = adminUserId;
  transaction.metadata = { ...transaction.metadata, verificationNote };
  await transaction.save();

  if (transaction.type === 'subscription' && transaction.subscription) {
    const subscription = await Subscription.findByIdAndUpdate(
      transaction.subscription._id,
      { status: 'active', startsAt: new Date() },
      { new: true }
    );
    const premiumRank = subscription.plan === 'gold' ? 2 : 1;
    await User.findByIdAndUpdate(transaction.user, {
      premiumPlan: subscription.plan,
      premiumRank,
      $addToSet: { badges: subscription.plan === 'gold' ? 'Premium Gold' : 'Premium Bronze' }
    });
  }

  if (transaction.type === 'mission_escrow' && transaction.mission) {
    const mission = await Mission.findById(transaction.mission);
    if (mission) {
      mission.paymentTransaction = transaction._id;
      mission.status = mission.talentAcceptedAt ? 'in_progress' : 'pending_payment';
      await mission.save();
    }
  }

  const payer = await User.findById(transaction.user).select('email');
  if (payer?.email) await sendEmail({ to: payer.email, ...emailTemplates.paymentConfirmed(transaction.amount) });
  return transaction;
}

export async function rejectPayment(transactionId, adminUserId, rejectedReason = '') {
  const transaction = await Transaction.findById(transactionId);
  if (!transaction) throw new Error('Transaction introuvable');

  transaction.status = 'rejected';
  transaction.verifiedBy = adminUserId;
  transaction.rejectedReason = rejectedReason;
  await transaction.save();
  return transaction;
}

export async function releasePayment(transactionId, adminUserId) {
  const transaction = await Transaction.findById(transactionId);
  if (!transaction) throw new Error('Transaction introuvable');
  if (transaction.status !== 'verified') throw new Error('Paiement non vérifié');

  if (transaction.type === 'mission_escrow' && transaction.mission) {
    const mission = await Mission.findById(transaction.mission).populate('selectedTalent', 'email');
    if (!mission) throw new Error('Mission introuvable');
    if (!mission.clientCompletedAt || !mission.talentCompletedAt) {
      throw new Error('Les deux parties doivent confirmer la fin avant libération');
    }
    mission.status = 'completed';
    mission.commission = calculateCommission(mission.budget);
    await mission.save();
    if (mission.selectedTalent?.email) await sendEmail({ to: mission.selectedTalent.email, ...emailTemplates.paymentReleased(mission.commission.talentNetAmount) });
  }

  transaction.status = 'released';
  transaction.releasedBy = adminUserId;
  await transaction.save();

  const payer = await User.findById(transaction.user).select('email');
  if (payer?.email) await sendEmail({ to: payer.email, ...emailTemplates.paymentReleased(transaction.amount) });
  return transaction;
}

function buildPaymentInstructions(provider, transaction) {
  const base = { reference: transaction.externalReference, amount: transaction.amount, currency: transaction.currency };
  if (provider === 'usdt_bep20') {
    return {
      ...base,
      method: 'USDT BEP20',
      network: 'BEP20',
      wallet: process.env.CAMPUSJOBS_USDT_BEP20_WALLET,
      message: 'Envoyez exactement le montant demandé, puis renseignez la référence de transaction.'
    };
  }

  return {
    ...base,
    method: 'MTN Mobile Money',
    phoneNumber: process.env.CAMPUSJOBS_MTN_NUMBER,
    accountName: process.env.CAMPUSJOBS_MTN_ACCOUNT_NAME,
    message: 'Envoyez le paiement au numéro CampusJobs, puis renseignez le nom payeur, numéro payeur et référence MTN.'
  };
}
