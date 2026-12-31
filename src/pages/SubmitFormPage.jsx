import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Rocket, AlertCircle, Plus, Trash2, Upload, Lock, AlertTriangle, Mail, CheckCircle2 } from 'lucide-react';
import Button from '../components/common/Button';
import PayPalCheckoutButton from '../components/common/PayPalCheckoutButton';
import NewYearOfferBanner from '../components/common/NewYearOfferBanner';
import { founderPricingPlans } from '../data/mockData';
import { industriesMeta } from '../data/industriesData';
import { useCatalogData, usePricingPlans } from '../utils/catalogOverrides';
import { apiFetch, getLocalSession, setLocalSession } from '../utils/api';
import { parsePriceNumber, setUserIdentity, trackEvent } from '../utils/analytics';
import { getEffectivePlanPricing, useNewYearOfferCountdown } from '../utils/newYearOffer';

const PRICING_OPTIONS = ['Free', 'Freemium', 'Free Trial', 'Paid'];

const FEATURE_FLAGS = [
  { key: 'waitlist', label: 'Waitlist' },
  { key: 'mobileApp', label: 'Mobile App' },
  { key: 'api', label: 'API' },
  { key: 'browserExtension', label: 'Browser Extension' },
  { key: 'openSource', label: 'Open Source' },
  { key: 'noSignupRequired', label: 'No Signup Required' }
];

function isValidUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isValidImageSource(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('data:image/webp')) return true;
  return isValidUrl(trimmed);
}

function compressWebpFile(file, { maxWidth = 800, targetMaxChars = 45000, onSuccess, onError }) {
  if (!file) return;
  const isWebp = file.type === 'image/webp' || file.name.toLowerCase().endsWith('.webp');
  if (!isWebp) {
    onError?.(`"${file.name}" rejected. Only .webp format is allowed.`);
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / Math.max(img.width || maxWidth, 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round((img.width || maxWidth) * scale));
      canvas.height = Math.max(1, Math.round((img.height || maxWidth) * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      let quality = 0.8;
      let dataUrl = canvas.toDataURL('image/webp', quality);
      while (dataUrl.length > targetMaxChars && quality > 0.35) {
        quality = Number((quality - 0.1).toFixed(2));
        dataUrl = canvas.toDataURL('image/webp', quality);
      }
      onSuccess(dataUrl, file.name);
    };
    img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function SubmitFormPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { categories } = useCatalogData();
  const plans = usePricingPlans();
  const activePlans = plans.length > 0 ? plans : founderPricingPlans;
  const defaultPlanId = activePlans[0]?.id || 'fast-track';
  const requestedPlan = searchParams.get('plan');
  const selectedPlanObj = activePlans.find(p => p.id === requestedPlan) || activePlans[0];
  const initialPlan = selectedPlanObj?.id || defaultPlanId;
  const offerCountdown = useNewYearOfferCountdown();
  const effectivePlanPricing = getEffectivePlanPricing(selectedPlanObj, offerCountdown.active);

  const [authUser, setAuthUser] = useState(() => getLocalSession());
  const [authChecking, setAuthChecking] = useState(true);
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [paypalAvailable, setPaypalAvailable] = useState(true);
  const [formData, setFormData] = useState({
    toolName: '',
    websiteUrl: '',
    logoUrl: '',
    screenshotUrl: '',
    primaryCategory: categories[0]?.slug || '',
    relatedCategory: '',
    industry: industriesMeta[0]?.slug || '',
    pricingModel: 'Freemium',
    startingPrice: '',
    shortDesc: '',
    toolDescription: '',
    keyFeatures: '',
    pros: '',
    cons: '',
    bestFor: '',
    notIdealFor: '',
    commonUseCases: '',
    faqs: [{ q: '', a: '' }],
    youtubeUrl: '',
    instagramUrl: '',
    facebookUrl: '',
    twitterUrl: '',
    linkedinUrl: '',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    featureFlags: {
      waitlist: false,
      mobileApp: false,
      api: false,
      browserExtension: false,
      openSource: false,
      noSignupRequired: false
    },
    founderName: authUser?.name || '',
    founderEmail: authUser?.email || '',
    selectedPlan: initialPlan,
    consentTerms: false
  });

  useEffect(() => {
    let cancelled = false;
    apiFetch('/api/auth/me')
      .then((res) => {
        if (cancelled) return;
        const user = res?.user || null;
        setAuthUser(user);
        setLocalSession(user);
        if (user) {
          setFormData(prev => ({
            ...prev,
            founderName: prev.founderName || user.name || '',
            founderEmail: prev.founderEmail || user.email || ''
          }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAuthUser(null);
          setLocalSession(null);
        }
      })
      .finally(() => {
        if (!cancelled) setAuthChecking(false);
      });
    return () => { cancelled = true; };
  }, []);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) setError('');
    if (errorField === field) setErrorField('');
  };

  const toggleFeatureFlag = (key) => {
    setFormData(prev => ({
      ...prev,
      featureFlags: {
        ...prev.featureFlags,
        [key]: !prev.featureFlags[key]
      }
    }));
  };

  const updateFaq = (index, key, value) => {
    setFormData(prev => ({
      ...prev,
      faqs: prev.faqs.map((item, idx) => (idx === index ? { ...item, [key]: value } : item))
    }));
  };

  const addFaq = () => {
    setFormData(prev => ({ ...prev, faqs: [...prev.faqs, { q: '', a: '' }] }));
  };

  const removeFaq = (index) => {
    setFormData(prev => ({
      ...prev,
      faqs: prev.faqs.length > 1 ? prev.faqs.filter((_, idx) => idx !== index) : [{ q: '', a: '' }]
    }));
  };

  const failField = (field, message) => {
    setError(message);
    setErrorField(field);
    if (typeof document !== 'undefined') {
      const container = document.querySelector(`[data-field="${field}"]`);
      if (container) {
        container.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const focusEl = container.querySelector('input, textarea, select, button');
        if (focusEl && typeof focusEl.focus === 'function') {
          setTimeout(() => focusEl.focus({ preventScroll: true }), 260);
        }
      }
    }
    return false;
  };

  const getFieldStyle = (field, base = inputStyle) => (
    errorField === field
      ? { ...base, border: '1.5px solid #e11d48', boxShadow: '0 0 0 3px rgba(225, 29, 72, 0.14)' }
      : base
  );

  const renderFieldError = (field) => (
    errorField === field && error ? (
      <div style={{ color: '#e11d48', fontSize: '0.78rem', fontWeight: 600, marginTop: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
        <AlertCircle size={13} />
        <span>{error}</span>
      </div>
    ) : null
  );

  const validateForm = () => {
    if (!formData.toolName.trim()) return failField('toolName', 'Please enter Tool Name.');
    if (!isValidUrl(formData.websiteUrl.trim())) return failField('websiteUrl', 'Please enter a valid Website URL (https://...).');
    if (!isValidImageSource(formData.logoUrl)) return failField('logoUrl', 'Please upload a Tool Logo (.webp) or enter a valid image URL.');
    if (formData.screenshotUrl.trim() && !isValidImageSource(formData.screenshotUrl)) {
      return failField('screenshotUrl', 'Tool Website Image must be a .webp upload or valid http(s) URL.');
    }
    if (!formData.primaryCategory) return failField('primaryCategory', 'Please select a Category.');
    if (!formData.industry) return failField('industry', 'Please select an Industry.');
    if (!formData.pricingModel) return failField('pricingModel', 'Please select a Pricing option.');
    if (!formData.shortDesc.trim()) return failField('shortDesc', 'Please enter Short Description.');
    if (!formData.toolDescription.trim()) return failField('toolDescription', 'Please enter Tool Description.');
    if (!formData.founderName.trim()) return failField('founderName', 'Please enter User Name.');
    if (!isValidEmail(formData.founderEmail.trim())) return failField('founderEmail', 'Please enter a valid User Email ID.');
    if (!formData.consentTerms) return failField('consentTerms', 'Please agree to the Terms of Service.');

    const optionalUrls = [
      ['YouTube Link', formData.youtubeUrl],
      ['Instagram Link', formData.instagramUrl],
      ['Facebook Link', formData.facebookUrl],
      ['Twitter / X Link', formData.twitterUrl],
      ['LinkedIn Link', formData.linkedinUrl]
    ];
    for (const [label, val] of optionalUrls) {
      if (val.trim() && !isValidUrl(val.trim())) {
        setError(`${label} must start with http:// or https://.`);
        setErrorField('');
        return false;
      }
    }
    setError('');
    setErrorField('');
    return true;
  };

  const submitTool = async (receiptOverride = null) => {
    if (!validateForm()) return;
    setSubmitting(true);
    setError('');
    const activeReceipt = receiptOverride || paymentReceipt || null;
    const planValue = parsePriceNumber(effectivePlanPricing.price);
    try {
      await apiFetch('/api/submissions', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          freeTrial: formData.pricingModel === 'Free Trial',
          faqs: formData.faqs.filter(f => f.q.trim() || f.a.trim()),
          payment: activeReceipt
        })
      });
      trackEvent('tool_submitted', {
        plan_id: formData.selectedPlan,
        plan_name: selectedPlanObj?.name || formData.selectedPlan,
        value: activeReceipt ? Number(activeReceipt.amount || planValue) : planValue,
        currency: activeReceipt?.currency || 'USD',
        payment_status: activeReceipt ? 'paid' : 'unpaid',
        category: formData.category || ''
      });
      navigate('/submit/success');
    } catch (err) {
      setError(err.message || 'Could not submit right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitTool();
  };

  if (authChecking && !authUser) {
    return (
      <div className="route-loader" role="status" aria-live="polite" style={{ minHeight: '55vh' }}>
        <span className="route-loader-spinner" aria-hidden="true" />
        <span>Checking account session…</span>
      </div>
    );
  }

  if (!authUser) {
    const nextPath = `${location.pathname}${location.search}`;
    return (
      <div className="page-wrapper container" style={{ maxWidth: '520px', paddingTop: '3.5rem', paddingBottom: '4rem' }}>
        <div className="glass-card" style={{ padding: '2.5rem 2rem', borderRadius: '22px', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'rgba(99, 102, 241, 0.12)', color: 'var(--accent-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
            <Lock size={22} />
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Login Required to Submit a Tool
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6, marginBottom: '1.75rem' }}>
            Please log in or create a free account before submitting your AI tool so we can link your listing and send review updates.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={`/login?next=${encodeURIComponent(nextPath)}`} className="btn btn-primary">
              Login to Submit
            </Link>
            <Link to={`/signup?next=${encodeURIComponent(nextPath)}`} className="btn btn-secondary">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper container" style={{ maxWidth: '820px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.5rem' }}>
          <Rocket size={14} />
          {selectedPlanObj ? `${selectedPlanObj.name} · ${effectivePlanPricing.price}` : 'Tool Submission'}
        </div>
        <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
          Submit Your AI Tool
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
          Fill in the details below to submit your product for editorial review.
        </p>
      </div>

      {/* Special Category Pricing Notice (Casino, Gambling & NSFW) */}
      <div
        className="glass-card"
        style={{
          padding: '1.15rem 1.35rem',
          borderRadius: '14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
          border: '1px solid rgba(245, 158, 11, 0.35)',
          background: 'rgba(245, 158, 11, 0.06)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: '1 1 360px' }}>
          <AlertTriangle size={20} style={{ color: '#f59e0b', flexShrink: 0, marginTop: '2px' }} />
          <div>
            <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
              Casino, Gambling &amp; NSFW Tools — Separate Pricing
            </div>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.55 }}>
              Submitting a <strong>Casino, Gambling, or NSFW</strong> tool? Standard plans do not apply and custom pricing is required. Message us first to get custom rates.
            </p>
          </div>
        </div>
        <Link
          to="/contact?subject=Casino%20%2F%20Gambling%20%2F%20NSFW%20Tool%20Listing"
          className="btn btn-secondary btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', whiteSpace: 'nowrap' }}
        >
          <Mail size={14} />
          Message Us
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="glass-card submit-minimal-form" style={{ padding: '2rem', borderRadius: '20px', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {error && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              background: 'rgba(225, 29, 72, 0.08)',
              border: '1px solid rgba(225, 29, 72, 0.25)',
              color: '#e11d48',
              fontSize: '0.875rem',
              fontWeight: 600
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Basic Info */}
        <section style={sectionStyle}>
          <h2 style={headingStyle}>Basic Details</h2>
          <div style={gridTwoStyle}>
            <div data-field="toolName">
              <label style={{ ...labelStyle, color: errorField === 'toolName' ? '#e11d48' : labelStyle.color }}>Tool Name *</label>
              <input type="text" required placeholder="e.g. ChatGPT" value={formData.toolName} onChange={e => updateField('toolName', e.target.value)} style={getFieldStyle('toolName')} />
              {renderFieldError('toolName')}
            </div>
            <div data-field="websiteUrl">
              <label style={{ ...labelStyle, color: errorField === 'websiteUrl' ? '#e11d48' : labelStyle.color }}>Website URL *</label>
              <input type="url" required placeholder="https://yourtool.com" value={formData.websiteUrl} onChange={e => updateField('websiteUrl', e.target.value)} style={getFieldStyle('websiteUrl')} />
              {renderFieldError('websiteUrl')}
            </div>
            <div data-field="logoUrl">
              <label style={{ ...labelStyle, color: errorField === 'logoUrl' ? '#e11d48' : labelStyle.color }}>Tool Logo * (.webp)</label>
              {!formData.logoUrl ? (
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    width: '100%',
                    minHeight: '44px',
                    padding: '0.625rem 0.875rem',
                    borderRadius: '10px',
                    border: errorField === 'logoUrl' ? '1.5px dashed #e11d48' : '1px dashed var(--border-medium)',
                    boxShadow: errorField === 'logoUrl' ? '0 0 0 3px rgba(225, 29, 72, 0.14)' : 'none',
                    background: 'var(--bg-elevated)',
                    color: errorField === 'logoUrl' ? '#e11d48' : 'var(--text-secondary)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Upload size={15} />
                  <span>Upload Logo (.webp)</span>
                  <input
                    type="file"
                    accept=".webp,image/webp"
                    hidden
                    onChange={e => {
                      const file = e.target.files?.[0];
                      compressWebpFile(file, {
                        maxWidth: 256,
                        targetMaxChars: 35000,
                        onError: setError,
                        onSuccess: (dataUrl, fileName) => {
                          updateField('logoUrl', dataUrl);
                          updateField('logoFileName', fileName);
                        }
                      });
                    }}
                  />
                </label>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.65rem', padding: '0.45rem 0.75rem', borderRadius: '10px', border: '1px solid var(--border-medium)', background: 'var(--bg-card)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                    <img src={formData.logoUrl} alt={formData.toolName || 'AI tool'} style={{ width: '32px', height: '32px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {formData.logoFileName || 'logo.webp'}
                    </span>
                  </div>
                  <button type="button" onClick={() => { updateField('logoUrl', ''); updateField('logoFileName', ''); }} style={{ background: 'none', border: 'none', color: '#e11d48', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
                    Remove
                  </button>
                </div>
              )}
              {renderFieldError('logoUrl')}
            </div>
            <div data-field="screenshotUrl">
              <label style={{ ...labelStyle, color: errorField === 'screenshotUrl' ? '#e11d48' : labelStyle.color }}>Tool Website Image (.webp)</label>
              {!formData.screenshotUrl ? (
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    width: '100%',
                    minHeight: '44px',
                    padding: '0.625rem 0.875rem',
                    borderRadius: '10px',
                    border: '1px dashed var(--border-medium)',
                    background: 'var(--bg-elevated)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Upload size={15} />
                  <span>Upload Website Image (.webp)</span>
                  <input
                    type="file"
                    accept=".webp,image/webp"
                    hidden
                    onChange={e => {
                      const file = e.target.files?.[0];
                      compressWebpFile(file, {
                        maxWidth: 800,
                        targetMaxChars: 45000,
                        onError: setError,
                        onSuccess: (dataUrl, fileName) => {
                          updateField('screenshotUrl', dataUrl);
                          updateField('screenshotFileName', fileName);
                        }
                      });
                    }}
                  />
                </label>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.65rem', padding: '0.45rem 0.75rem', borderRadius: '10px', border: '1px solid var(--border-medium)', background: 'var(--bg-card)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                    <img src={formData.screenshotUrl} alt={formData.toolName || 'AI tool'} style={{ width: '48px', height: '32px', borderRadius: '6px', objectFit: 'cover', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {formData.screenshotFileName || 'preview.webp'}
                    </span>
                  </div>
                  <button type="button" onClick={() => { updateField('screenshotUrl', ''); updateField('screenshotFileName', ''); }} style={{ background: 'none', border: 'none', color: '#e11d48', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Classification & Pricing */}
        <section style={sectionStyle}>
          <h2 style={headingStyle}>Category, Industry &amp; Pricing</h2>
          <div style={gridTwoStyle}>
            <div data-field="primaryCategory">
              <label style={{ ...labelStyle, color: errorField === 'primaryCategory' ? '#e11d48' : labelStyle.color }}>Category *</label>
              <select required value={formData.primaryCategory} onChange={e => updateField('primaryCategory', e.target.value)} style={getFieldStyle('primaryCategory')}>
                {categories.map(c => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
              {renderFieldError('primaryCategory')}
            </div>
            <div>
              <label style={labelStyle}>Related Category</label>
              <select value={formData.relatedCategory} onChange={e => updateField('relatedCategory', e.target.value)} style={inputStyle}>
                <option value="">None (Optional)</option>
                {categories.map(c => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>
            <div data-field="industry">
              <label style={{ ...labelStyle, color: errorField === 'industry' ? '#e11d48' : labelStyle.color }}>Industry *</label>
              <select required value={formData.industry} onChange={e => updateField('industry', e.target.value)} style={getFieldStyle('industry')}>
                {industriesMeta.map(ind => (
                  <option key={ind.id} value={ind.slug}>{ind.name}</option>
                ))}
              </select>
              {renderFieldError('industry')}
            </div>
            <div>
              <label style={labelStyle}>Starting Price / Plan</label>
              <input type="text" placeholder="e.g. $20/mo or Free" value={formData.startingPrice} onChange={e => updateField('startingPrice', e.target.value)} style={inputStyle} />
            </div>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <label style={labelStyle}>Pricing *</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {PRICING_OPTIONS.map(option => {
                const active = formData.pricingModel === option;
                return (
                  <button
                    type="button"
                    key={option}
                    onClick={() => updateField('pricingModel', option)}
                    style={{
                      padding: '0.5rem 1rem',
                      borderRadius: '999px',
                      border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-medium)'}`,
                      background: active ? 'var(--accent-primary)' : 'var(--bg-elevated)',
                      color: active ? '#ffffff' : 'var(--text-secondary)',
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Descriptions & Pros/Cons */}
        <section style={sectionStyle}>
          <h2 style={headingStyle}>Descriptions &amp; Key Details</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div data-field="shortDesc">
              <label style={{ ...labelStyle, color: errorField === 'shortDesc' ? '#e11d48' : labelStyle.color }}>Short Description *</label>
              <textarea rows={2} required placeholder="2-3 short sentences summarizing your tool..." value={formData.shortDesc} onChange={e => updateField('shortDesc', e.target.value)} style={getFieldStyle('shortDesc')} />
              {renderFieldError('shortDesc')}
            </div>
            <div data-field="toolDescription">
              <label style={{ ...labelStyle, color: errorField === 'toolDescription' ? '#e11d48' : labelStyle.color }}>Tool Description *</label>
              <textarea rows={4} required placeholder="Detailed overview of how the tool works and what it offers..." value={formData.toolDescription} onChange={e => updateField('toolDescription', e.target.value)} style={getFieldStyle('toolDescription')} />
              {renderFieldError('toolDescription')}
            </div>
            <div>
              <label style={labelStyle}>Key Features (One per line)</label>
              <textarea rows={3} placeholder="Feature 1&#10;Feature 2&#10;Feature 3" value={formData.keyFeatures} onChange={e => updateField('keyFeatures', e.target.value)} style={inputStyle} />
            </div>
            <div style={gridTwoStyle}>
              <div>
                <label style={labelStyle}>Pros</label>
                <textarea rows={3} placeholder="Strengths (one per line)..." value={formData.pros} onChange={e => updateField('pros', e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Cons</label>
                <textarea rows={3} placeholder="Limitations (one per line)..." value={formData.cons} onChange={e => updateField('cons', e.target.value)} style={inputStyle} />
              </div>
            </div>
          </div>
        </section>

        {/* Decision Guide & Use Cases */}
        <section style={sectionStyle}>
          <h2 style={headingStyle}>Decision Guide &amp; Common Use Cases</h2>
          <div style={gridTwoStyle}>
            <div>
              <label style={labelStyle}>Best suited to</label>
              <input type="text" placeholder="e.g. Developers, marketing teams" value={formData.bestFor} onChange={e => updateField('bestFor', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>May not suit</label>
              <input type="text" placeholder="e.g. Offline-only environments" value={formData.notIdealFor} onChange={e => updateField('notIdealFor', e.target.value)} style={inputStyle} />
            </div>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <label style={labelStyle}>Common Use Cases</label>
            <textarea rows={2} placeholder="e.g. Blog drafting, code refactoring, customer support..." value={formData.commonUseCases} onChange={e => updateField('commonUseCases', e.target.value)} style={inputStyle} />
          </div>
        </section>

        {/* Features Checkboxes */}
        <section style={sectionStyle}>
          <h2 style={headingStyle}>Features</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {FEATURE_FLAGS.map(item => {
              const checked = Boolean(formData.featureFlags[item.key]);
              return (
                <label
                  key={item.key}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 0.9rem',
                    borderRadius: '10px',
                    border: `1px solid ${checked ? 'var(--accent-primary)' : 'var(--border-medium)'}`,
                    background: checked ? 'rgba(99, 102, 241, 0.12)' : 'var(--bg-elevated)',
                    color: checked ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleFeatureFlag(item.key)}
                    style={{ accentColor: '#6366f1' }}
                  />
                  {item.label}
                </label>
              );
            })}
          </div>
        </section>

        {/* FAQs */}
        <section style={sectionStyle}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
            <h2 style={{ ...headingStyle, marginBottom: 0 }}>FAQs</h2>
            <button type="button" onClick={addFaq} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Plus size={14} /> Add FAQ
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {formData.faqs.map((faq, idx) => (
              <div key={idx} className="submit-faq-row">
                <input
                  type="text"
                  placeholder={`Question ${idx + 1}`}
                  value={faq.q}
                  onChange={e => updateFaq(idx, 'q', e.target.value)}
                  style={inputStyle}
                />
                <input
                  type="text"
                  placeholder={`Answer ${idx + 1}`}
                  value={faq.a}
                  onChange={e => updateFaq(idx, 'a', e.target.value)}
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => removeFaq(idx)}
                  aria-label="Remove FAQ"
                  style={{ padding: '0.62rem', borderRadius: '10px', border: '1px solid var(--border-medium)', background: 'var(--bg-elevated)', color: 'var(--text-muted)', cursor: 'pointer' }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Social Media */}
        <section style={sectionStyle}>
          <h2 style={headingStyle}>Social Media</h2>
          <div style={gridTwoStyle}>
            <div>
              <label style={labelStyle}>YouTube Link</label>
              <input type="url" placeholder="https://youtube.com/@..." value={formData.youtubeUrl} onChange={e => updateField('youtubeUrl', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Instagram Link</label>
              <input type="url" placeholder="https://instagram.com/..." value={formData.instagramUrl} onChange={e => updateField('instagramUrl', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Facebook Link</label>
              <input type="url" placeholder="https://facebook.com/..." value={formData.facebookUrl} onChange={e => updateField('facebookUrl', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Twitter / X Link</label>
              <input type="url" placeholder="https://x.com/..." value={formData.twitterUrl} onChange={e => updateField('twitterUrl', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>LinkedIn Link</label>
              <input type="url" placeholder="https://linkedin.com/company/..." value={formData.linkedinUrl} onChange={e => updateField('linkedinUrl', e.target.value)} style={inputStyle} />
            </div>
          </div>
        </section>

        {/* SEO Metadata */}
        <section style={sectionStyle}>
          <h2 style={headingStyle}>SEO Metadata</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div>
              <label style={labelStyle}>Meta Title</label>
              <input type="text" placeholder="SEO Meta Title" value={formData.metaTitle} onChange={e => updateField('metaTitle', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Meta Description</label>
              <textarea rows={2} placeholder="SEO Meta Description" value={formData.metaDescription} onChange={e => updateField('metaDescription', e.target.value)} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Meta Keywords</label>
              <input type="text" placeholder="keyword1, keyword2, keyword3" value={formData.metaKeywords} onChange={e => updateField('metaKeywords', e.target.value)} style={inputStyle} />
            </div>
          </div>
        </section>

        {/* User Details */}
        <section style={sectionStyle}>
          <h2 style={headingStyle}>Your Details</h2>
          <div style={gridTwoStyle}>
            <div data-field="founderName">
              <label style={{ ...labelStyle, color: errorField === 'founderName' ? '#e11d48' : labelStyle.color }}>User Name *</label>
              <input type="text" required placeholder="Your full name" value={formData.founderName} onChange={e => updateField('founderName', e.target.value)} style={getFieldStyle('founderName')} />
              {renderFieldError('founderName')}
            </div>
            <div data-field="founderEmail">
              <label style={{ ...labelStyle, color: errorField === 'founderEmail' ? '#e11d48' : labelStyle.color }}>User Email ID *</label>
              <input type="email" required placeholder="you@company.com" value={formData.founderEmail} onChange={e => updateField('founderEmail', e.target.value)} style={getFieldStyle('founderEmail')} />
              {renderFieldError('founderEmail')}
            </div>
          </div>
        </section>

        {/* Consent & Submit */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)' }}>
          <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5, cursor: 'pointer' }}>
            <input
              type="checkbox"
              required
              checked={formData.consentTerms}
              onChange={e => updateField('consentTerms', e.target.checked)}
              style={{ width: '17px', height: '17px', accentColor: '#6366f1', marginTop: '2px', flexShrink: 0 }}
            />
            <span>
              I confirm the submitted information is accurate and agree to the <Link to="/terms" style={{ color: 'var(--accent-primary)' }}>Terms of Service</Link> and <Link to="/sponsored-policy" style={{ color: 'var(--accent-primary)' }}>Sponsored Content Policy</Link>.
            </span>
          </label>

          <div
            style={{
              padding: '1.15rem 1.25rem',
              borderRadius: '14px',
              border: '1px solid var(--border-medium)',
              background: 'var(--bg-elevated)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.9rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>Selected Package</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {selectedPlanObj?.name || 'Listing Package'}
                </div>
                {paypalAvailable && !paymentReceipt && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                    Pay with PayPal or Card below to submit your tool automatically.
                  </div>
                )}
              </div>
              <div style={{ textAlign: 'right' }}>
                {effectivePlanPricing.isOfferActive && effectivePlanPricing.regularPrice && (
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-muted)', textDecoration: 'line-through', marginRight: '0.45rem' }}>
                    {effectivePlanPricing.regularPrice}
                  </span>
                )}
                <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                  {effectivePlanPricing.price}
                </span>
                {selectedPlanObj?.period && (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: '0.35rem' }}>
                    {selectedPlanObj.period}
                  </span>
                )}
              </div>
            </div>

            {effectivePlanPricing.isOfferActive && (
              <NewYearOfferBanner style={{ marginBottom: 0, padding: '0.75rem 1rem' }} />
            )}

            {paymentReceipt ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', color: '#10b981', fontSize: '0.875rem', fontWeight: 600 }}>
                <CheckCircle2 size={18} />
                <span>
                  Payment verified via PayPal (Order #{paymentReceipt.orderId} · ${paymentReceipt.amount} {paymentReceipt.currency})
                </span>
              </div>
            ) : (
              <PayPalCheckoutButton
                planId={formData.selectedPlan}
                planName={selectedPlanObj?.name || formData.selectedPlan}
                planPrice={parsePriceNumber(effectivePlanPricing.price)}
                disabled={!formData.consentTerms || submitting}
                onConfigLoaded={(available) => setPaypalAvailable(available)}
                onValidate={validateForm}
                onSuccess={(receipt) => {
                  const paidValue = Number(receipt?.amount || parsePriceNumber(effectivePlanPricing.price));
                  const planName = selectedPlanObj?.name || formData.selectedPlan;
                  trackEvent('purchase', {
                    transaction_id: receipt?.orderId || '',
                    value: paidValue,
                    currency: receipt?.currency || 'USD',
                    plan_id: formData.selectedPlan,
                    plan_name: planName,
                    payment_method: 'paypal',
                    payment_status: 'passed',
                    ecommerce: {
                      transaction_id: receipt?.orderId || '',
                      value: paidValue,
                      currency: receipt?.currency || 'USD',
                      items: [{
                        item_id: formData.selectedPlan,
                        item_name: planName,
                        price: paidValue,
                        quantity: 1
                      }]
                    }
                  });
                  setPaymentReceipt(receipt);
                  submitTool(receipt);
                }}
                onError={(msg) => setError(msg)}
              />
            )}
          </div>

          {(!paypalAvailable || paymentReceipt) && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Button
                type="submit"
                variant="primary"
                size="md"
                icon={Rocket}
                iconPosition="right"
                disabled={!formData.consentTerms || submitting}
              >
                {submitting ? 'Submitting...' : paymentReceipt ? 'Complete Submission' : 'Submit Tool'}
              </Button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}

const sectionStyle = {
  paddingBottom: '1.25rem',
  borderBottom: '1px solid var(--border-subtle)'
};

const gridTwoStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
  gap: '1rem'
};

const headingStyle = {
  fontSize: '1.05rem',
  fontWeight: 700,
  color: 'var(--text-primary)',
  marginBottom: '1rem'
};

const labelStyle = {
  display: 'block',
  fontSize: '0.8125rem',
  fontWeight: 600,
  color: 'var(--text-secondary)',
  marginBottom: '0.35rem'
};

const inputStyle = {
  width: '100%',
  background: 'var(--bg-card)',
  border: '1px solid var(--border-medium)',
  borderRadius: '10px',
  padding: '0.625rem 0.875rem',
  color: 'var(--text-primary)',
  fontSize: '0.875rem',
  outline: 'none'
};
