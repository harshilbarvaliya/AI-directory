const OFFER_END_TIMESTAMP = new Date('2027-01-15T23:59:59+05:30').getTime();

const NEW_YEAR_OFFER_PRICES = {
  'fast-track': { name: 'Fast Track Review', offerAmount: '19.00', regularAmount: '69.00' },
  'pro-launch': { name: 'Pro Launch Package', offerAmount: '59.00', regularAmount: '119.00' },
  'growth-campaign': { name: 'Growth Package', offerAmount: '119.00', regularAmount: '219.00' }
};

const DEFAULT_PLAN_PRICES = {
  'fast-track': { name: 'Fast Track Review', amount: '19.00' },
  'pro-launch': { name: 'Pro Launch Package', amount: '59.00' },
  'growth-campaign': { name: 'Growth Package', amount: '119.00' },
  'launch-max': { name: 'Launch Max', amount: '299.00' },
  'founder-pro-monthly': { name: 'Founder Pro', amount: '29.00' }
};

export function getPayPalConfig() {
  const clientId = String(process.env.PAYPAL_CLIENT_ID || '').trim();
  const clientSecret = String(process.env.PAYPAL_CLIENT_SECRET || '').trim();
  const env = String(process.env.PAYPAL_ENV || 'sandbox').trim().toLowerCase() === 'live' ? 'live' : 'sandbox';
  const baseUrl = env === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
  return {
    configured: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
    env,
    baseUrl
  };
}

function parsePriceAmount(rawPrice) {
  const match = String(rawPrice || '').replace(/,/g, '').match(/(\d+(?:\.\d{1,2})?)/);
  if (!match) return null;
  const num = Number(match[1]);
  if (!Number.isFinite(num) || num <= 0) return null;
  return num.toFixed(2);
}

export async function resolvePlanPricing(sql, planId) {
  const cleanId = String(planId || '').trim();
  const offerConfig = NEW_YEAR_OFFER_PRICES[cleanId] || null;
  if (offerConfig) {
    const isOfferActive = Date.now() <= OFFER_END_TIMESTAMP;
    return {
      planId: cleanId,
      name: offerConfig.name,
      amount: isOfferActive ? offerConfig.offerAmount : offerConfig.regularAmount,
      currency: 'USD'
    };
  }

  const fallback = DEFAULT_PLAN_PRICES[cleanId] || null;

  try {
    const rows = await sql`
      SELECT value_json
      FROM site_settings
      WHERE key = 'pricing_plans'
      LIMIT 1
    `;
    const overridePlans = Array.isArray(rows[0]?.value_json) ? rows[0].value_json : null;
    if (overridePlans) {
      const match = overridePlans.find(p => String(p?.id || '') === cleanId);
      if (match) {
        const parsed = parsePriceAmount(match.price);
        if (parsed) {
          return {
            planId: cleanId,
            name: String(match.name || fallback?.name || cleanId),
            amount: parsed,
            currency: 'USD'
          };
        }
      }
    }
  } catch {
    // Fallback to default plan pricing if site_settings lookup fails
  }

  if (!fallback) return null;
  return {
    planId: cleanId,
    name: fallback.name,
    amount: fallback.amount,
    currency: 'USD'
  };
}

export async function getPayPalAccessToken() {
  const cfg = getPayPalConfig();
  if (!cfg.configured) {
    throw new Error('PayPal is not configured on the server.');
  }
  const auth = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString('base64');
  const res = await fetch(`${cfg.baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(data.error_description || data.error || 'Failed to authenticate with PayPal.');
  }
  return { accessToken: data.access_token, baseUrl: cfg.baseUrl };
}

function formatPayPalError(data, fallback) {
  const detail = Array.isArray(data?.details) && data.details[0] ? data.details[0] : null;
  if (detail?.issue || detail?.description) {
    return [detail.issue, detail.description].filter(Boolean).join(': ');
  }
  return data?.error_description || data?.message || data?.error || fallback;
}

export async function createPayPalOrder({ planId, planName, amount, currency = 'USD', userEmail = '' }) {
  const { accessToken, baseUrl } = await getPayPalAccessToken();
  const res = await fetch(`${baseUrl}/v2/checkout/orders`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: planId,
          description: `Online AI Tools Directory - ${planName}`.slice(0, 127),
          custom_id: `${planId}|${String(userEmail || '').slice(0, 80)}`.slice(0, 127),
          amount: {
            currency_code: currency,
            value: String(amount)
          }
        }
      ],
      application_context: {
        brand_name: 'Online AI Tools Directory',
        shipping_preference: 'NO_SHIPPING',
        user_action: 'PAY_NOW'
      }
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.id) {
    throw new Error(formatPayPalError(data, 'Could not create PayPal order.'));
  }
  return data;
}

export async function capturePayPalOrder(orderId) {
  const cleanId = String(orderId || '').trim();
  if (!cleanId) {
    throw new Error('Missing PayPal orderId.');
  }
  const { accessToken, baseUrl } = await getPayPalAccessToken();
  const res = await fetch(`${baseUrl}/v2/checkout/orders/${encodeURIComponent(cleanId)}/capture`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.status !== 'COMPLETED') {
    throw new Error(formatPayPalError(data, 'PayPal payment capture did not complete.'));
  }
  const unit = data.purchase_units?.[0] || {};
  const capture = unit.payments?.captures?.[0] || {};
  return {
    orderId: data.id,
    captureId: capture.id || '',
    status: data.status,
    amount: capture.amount?.value || unit.amount?.value || '',
    currency: capture.amount?.currency_code || unit.amount?.currency_code || 'USD',
    payerEmail: data.payer?.email_address || '',
    payerName: [data.payer?.name?.given_name, data.payer?.name?.surname].filter(Boolean).join(' '),
    paidAt: capture.create_time || new Date().toISOString()
  };
}
