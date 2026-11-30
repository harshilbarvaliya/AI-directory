import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  Megaphone,
  Rocket,
  Send,
  ShieldCheck
} from 'lucide-react';
import Button from '../components/common/Button';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="page-wrapper container">
      <div className="page-hero">
        <div className="contact-kicker">
          <Mail size={14} />
          Get in Touch
        </div>
        <h1 className="page-hero-title">Contact &amp; Support</h1>
        <p className="page-hero-desc">
          Have an inquiry, listing correction, or sponsorship question? Reach out to our editorial and support team.
        </p>
      </div>

      <div className="contact-layout">
        {/* Left: Direct Channels & Info */}
        <aside className="contact-info-col" aria-label="Contact channels">
          <div className="contact-info-card">
            <span className="contact-info-icon"><ShieldCheck size={18} /></span>
            <div>
              <h3>Editorial &amp; Listing Corrections</h3>
              <p>Spot outdated pricing, a broken URL, or incorrect capabilities? Let us know and we’ll review it promptly.</p>
            </div>
          </div>

          <div className="contact-info-card">
            <span className="contact-info-icon"><Rocket size={18} /></span>
            <div>
              <h3>Founders &amp; Tool Submissions</h3>
              <p>Submitting a new AI product or updating your listing? Visit our <Link to="/submit">Submit Tool</Link> page or check <Link to="/pricing">Founder Pricing</Link>.</p>
            </div>
          </div>

          <div className="contact-info-card">
            <span className="contact-info-icon"><Megaphone size={18} /></span>
            <div>
              <h3>Sponsorships &amp; Partnerships</h3>
              <p>Interested in featured placements? Review our <Link to="/sponsored-policy">Sponsored Content Policy</Link> or message us directly.</p>
            </div>
          </div>

          <div className="contact-response-note">
            <Clock size={16} />
            <span>Typical response time: <strong>within 24 business hours</strong></span>
          </div>
        </aside>

        {/* Right: Contact Form */}
        <div className="contact-form-card">
          {submitted ? (
            <div className="contact-success-state">
              <CheckCircle2 size={46} className="contact-success-icon" />
              <h2>Message Sent</h2>
              <p>Thank you for reaching out. Our team has received your inquiry and will reply within 24 business hours.</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSubmitted(false)}>
                Send another message
              </button>
            </div>
          ) : (
            <form
              className="contact-form"
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
            >
              <div className="contact-form-row">
                <label className="contact-field">
                  <span>Your Name</span>
                  <input type="text" required placeholder="Jane Doe" />
                </label>
                <label className="contact-field">
                  <span>Email Address</span>
                  <input type="email" required placeholder="jane@company.com" />
                </label>
              </div>

              <label className="contact-field">
                <span>Subject / Department</span>
                <div className="contact-select-wrap">
                  <select defaultValue="General Inquiry">
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Founder / Submission Support">Founder / Submission Support</option>
                    <option value="Advertising / Sponsorship">Advertising / Sponsorship</option>
                    <option value="Report Inaccurate Listing / Broken Link">Report Inaccurate Listing / Broken Link</option>
                  </select>
                  <ChevronDown size={16} className="contact-select-icon" aria-hidden="true" />
                </div>
              </label>

              <label className="contact-field">
                <span>Message</span>
                <textarea rows={5} required placeholder="How can our editorial team help you?" />
              </label>

              <Button type="submit" variant="primary" size="lg" icon={Send} iconPosition="right" style={{ width: '100%' }}>
                Send Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
