import { useEffect, useState } from 'react';

export const OFFER_END_ISO = '2027-01-15T23:59:59+05:30';
export const OFFER_END_TIMESTAMP = new Date(OFFER_END_ISO).getTime();

export const NEW_YEAR_OFFER_PLANS = {
  'fast-track': {
    offerPrice: '$19',
    regularPrice: '$69',
    savingsLabel: 'Save $50'
  },
  'pro-launch': {
    offerPrice: '$59',
    regularPrice: '$119',
    savingsLabel: 'Save $60'
  },
  'growth-campaign': {
    offerPrice: '$119',
    regularPrice: '$219',
    savingsLabel: 'Save $100'
  }
};

export function isNewYearOfferActive(nowMs = Date.now()) {
  return nowMs <= OFFER_END_TIMESTAMP;
}

export function getOfferCountdown(nowMs = Date.now()) {
  const diff = OFFER_END_TIMESTAMP - nowMs;
  if (diff <= 0) {
    return { active: false, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { active: true, days, hours, minutes, seconds };
}

export function useNewYearOfferCountdown() {
  const [countdown, setCountdown] = useState(() => getOfferCountdown());

  useEffect(() => {
    if (!isNewYearOfferActive()) {
      setCountdown({ active: false, days: 0, hours: 0, minutes: 0, seconds: 0 });
      return undefined;
    }
    const timer = setInterval(() => {
      const next = getOfferCountdown();
      setCountdown(next);
      if (!next.active) {
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return countdown;
}

export function getEffectivePlanPricing(plan, offerActive = isNewYearOfferActive()) {
  const offerConfig = plan?.id ? NEW_YEAR_OFFER_PLANS[plan.id] : null;
  if (!offerConfig) {
    return {
      price: plan?.price || '$0',
      regularPrice: null,
      savingsLabel: null,
      isOfferActive: false
    };
  }
  if (offerActive) {
    return {
      price: offerConfig.offerPrice,
      regularPrice: offerConfig.regularPrice,
      savingsLabel: offerConfig.savingsLabel,
      isOfferActive: true
    };
  }
  return {
    price: offerConfig.regularPrice,
    regularPrice: null,
    savingsLabel: null,
    isOfferActive: false
  };
}
