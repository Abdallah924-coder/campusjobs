export const PLATFORM_COMMISSION_RATE = 0.15;

export function calculateCommission(amount) {
  const grossAmount = Number(amount);
  if (!Number.isFinite(grossAmount) || grossAmount <= 0) {
    throw new Error('Invalid mission amount');
  }

  const platformFee = Math.round(grossAmount * PLATFORM_COMMISSION_RATE);
  return {
    grossAmount,
    platformFee,
    talentNetAmount: grossAmount - platformFee,
    currency: 'XAF'
  };
}
