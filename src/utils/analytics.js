export function parsePriceNumber(priceStr) {
  const num = Number(String(priceStr || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

export function setUserIdentity(user) {
  if (typeof window === 'undefined' || !user) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    user_id: user.id ? String(user.id) : undefined,
    user_role: user.role || 'user'
  });
}

export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined' || !eventName) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...params
  });
}
