import React, { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../../utils/api';
import { trackEvent } from '../../utils/analytics';

let sdkPromise = null;
let loadedClientId = '';

function loadPayPalSdk(clientId) {
  if (typeof window === 'undefined' || !clientId) {
    return Promise.reject(new Error('PayPal Client ID is missing.'));
  }
  if (window.paypal && loadedClientId === clientId) {
    return Promise.resolve(window.paypal);
  }
  if (sdkPromise && loadedClientId === clientId) {
    return sdkPromise;
  }

  loadedClientId = clientId;
  sdkPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-paypal-sdk="1"]');
    if (existing) {
      existing.remove();
    }
    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD&intent=capture`;
    script.async = true;
    script.dataset.paypalSdk = '1';
    script.onload = () => {
      if (window.paypal) {
        resolve(window.paypal);
      } else {
        reject(new Error('PayPal SDK loaded without window.paypal.'));
      }
    };
    script.onerror = () => {
      sdkPromise = null;
      reject(new Error('Failed to load PayPal Checkout SDK.'));
    };
    document.body.appendChild(script);
  });
  return sdkPromise;
}

export default function PayPalCheckoutButton({
  planId,
  planName = '',
  planPrice = 0,
  disabled = false,
  onValidate,
  onSuccess,
  onError,
  onConfigLoaded
}) {
  const containerRef = useRef(null);
  const lastOrderIdRef = useRef('');
  const [config, setConfig] = useState({ loading: true, configured: false, clientId: '', env: 'sandbox' });
  const [sdkReady, setSdkReady] = useState(false);
  const [processing, setProcessing] = useState(false);

  const callbacksRef = useRef({ onValidate, onSuccess, onError, onConfigLoaded });
  callbacksRef.current = { onValidate, onSuccess, onError, onConfigLoaded };

  useEffect(() => {
    let active = true;
    apiFetch('/api/submissions?paypal_config=1')
      .then((data) => {
        if (!active) return;
        const isConfigured = Boolean(data?.configured && data?.clientId);
        setConfig({
          loading: false,
          configured: isConfigured,
          clientId: String(data?.clientId || ''),
          env: String(data?.env || 'sandbox')
        });
        callbacksRef.current.onConfigLoaded?.(isConfigured);
      })
      .catch(() => {
        if (!active) return;
        setConfig({ loading: false, configured: false, clientId: '', env: 'sandbox' });
        callbacksRef.current.onConfigLoaded?.(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!config.configured || !config.clientId || disabled) {
      setSdkReady(false);
      return undefined;
    }

    let cancelled = false;
    loadPayPalSdk(config.clientId)
      .then((paypal) => {
        if (cancelled || !containerRef.current) return;
        containerRef.current.innerHTML = '';
        const buttons = paypal.Buttons({
          style: {
            layout: 'vertical',
            color: 'gold',
            shape: 'rect',
            label: 'paypal',
            height: 44
          },
          onClick: (_data, actions) => {
            if (typeof callbacksRef.current.onValidate === 'function') {
              const valid = callbacksRef.current.onValidate();
              if (!valid) {
                return actions.reject();
              }
            }
            return actions.resolve();
          },
          createOrder: async () => {
            setProcessing(true);
            trackEvent('begin_checkout', {
              plan_id: planId,
              plan_name: planName || planId,
              value: Number(planPrice) || 0,
              currency: 'USD',
              payment_method: 'paypal',
              ecommerce: {
                currency: 'USD',
                value: Number(planPrice) || 0,
                items: [{
                  item_id: planId,
                  item_name: planName || planId,
                  price: Number(planPrice) || 0,
                  quantity: 1
                }]
              }
            });
            try {
              const res = await apiFetch('/api/submissions', {
                method: 'POST',
                body: JSON.stringify({
                  action: 'paypal_create',
                  planId
                })
              });
              if (!res?.orderId) {
                throw new Error('Could not create PayPal order.');
              }
              lastOrderIdRef.current = res.orderId;
              return res.orderId;
            } catch (err) {
              setProcessing(false);
              callbacksRef.current.onError?.(err.message || 'Could not start PayPal checkout.');
              throw err;
            }
          },
          onApprove: async (data) => {
            try {
              const res = await apiFetch('/api/submissions', {
                method: 'POST',
                body: JSON.stringify({
                  action: 'paypal_capture',
                  orderId: data.orderID
                })
              });
              if (!res?.payment) {
                throw new Error('Payment capture did not return a receipt.');
              }
              lastOrderIdRef.current = '';
              callbacksRef.current.onSuccess?.(res.payment);
            } catch (err) {
              const reason = err.message || 'PayPal payment verification failed.';
              trackEvent('payment_failed', {
                plan_id: planId,
                plan_name: planName || planId,
                value: Number(planPrice) || 0,
                currency: 'USD',
                payment_status: 'failed',
                reason
              });
              callbacksRef.current.onError?.(reason);
            } finally {
              setProcessing(false);
            }
          },
          onCancel: () => {
            setProcessing(false);
            if (lastOrderIdRef.current) {
              const orderId = lastOrderIdRef.current;
              lastOrderIdRef.current = '';
              apiFetch('/api/submissions', {
                method: 'POST',
                body: JSON.stringify({ action: 'paypal_status', orderId, status: 'Cancelled' })
              }).catch(() => {});
            }
            trackEvent('payment_cancelled', {
              plan_id: planId,
              plan_name: planName || planId,
              value: Number(planPrice) || 0,
              currency: 'USD',
              payment_status: 'cancelled'
            });
          },
          onError: (err) => {
            setProcessing(false);
            const reason = err?.message || 'PayPal checkout encountered an error.';
            if (lastOrderIdRef.current) {
              const orderId = lastOrderIdRef.current;
              lastOrderIdRef.current = '';
              apiFetch('/api/submissions', {
                method: 'POST',
                body: JSON.stringify({ action: 'paypal_status', orderId, status: 'Failed', errorMessage: reason })
              }).catch(() => {});
            }
            trackEvent('payment_failed', {
              plan_id: planId,
              plan_name: planName || planId,
              value: Number(planPrice) || 0,
              currency: 'USD',
              payment_status: 'failed',
              reason
            });
            callbacksRef.current.onError?.(reason);
          }
        });

        if (buttons.isEligible()) {
          buttons.render(containerRef.current);
          setSdkReady(true);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          callbacksRef.current.onError?.(err.message || 'Could not load PayPal.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [config.configured, config.clientId, planId, disabled]);

  if (config.loading) {
    return (
      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '0.5rem 0' }}>
        Loading PayPal Checkout...
      </div>
    );
  }

  if (!config.configured) {
    return null;
  }

  return (
    <div style={{ width: '100%' }}>
      {config.env === 'sandbox' && (
        <div style={{ fontSize: '0.75rem', color: '#f59e0b', marginBottom: '0.5rem', fontWeight: 600 }}>
          PayPal Sandbox Mode Active (Test Payments)
        </div>
      )}
      {disabled ? (
        <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px dashed var(--border-medium)', textAlign: 'center' }}>
          Please accept the Terms of Service above to enable PayPal Checkout.
        </div>
      ) : (
        <div style={{ opacity: processing ? 0.65 : 1, pointerEvents: processing ? 'none' : 'auto' }}>
          {!sdkReady && (
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', padding: '0.5rem 0' }}>
              Initializing PayPal buttons...
            </div>
          )}
          <div ref={containerRef} />
        </div>
      )}
    </div>
  );
}
