import React from 'react';
import { Crown, CheckCircle2, Zap, ArrowRight, ShieldCheck, QrCode } from 'lucide-react';
import { PRICING_PLANS } from '../data/mockData';

export default function PricingPassesView({ courses = [], onSelectPlan, onOpenCheckout }) {
  const syncedPlans = PRICING_PLANS.map((plan) => {
    const dbMatch = Array.isArray(courses) ? courses.find((c) => c.id === plan.id) : null;
    if (!dbMatch) return plan;
    return {
      ...plan,
      name: dbMatch.title || plan.name,
      price: dbMatch.price ?? plan.price,
      duration: dbMatch.duration || plan.duration,
      description: dbMatch.description || plan.description,
    };
  });

  return (
    <div className="portal-page-container">
      {/* Header Banner */}
      <div className="saas-card page-title-card">
        <div className="title-left">
          <div className="badge-row">
            <span style={{ backgroundColor: '#FCEEEE', color: '#991B1B', borderRadius: '9999px', padding: '4px 12px', fontSize: '11.5px', fontWeight: 600 }}>Instant UPI & QR Code Activation</span>
            <span style={{ backgroundColor: '#EFE7DC', color: '#594A4D', borderRadius: '9999px', padding: '4px 12px', fontSize: '11.5px', fontWeight: 600 }}>Zero Processing Fees</span>
          </div>
          <h2>Subscription Passes & Test Series Access</h2>
          <p className="page-desc-text">
            Choose the test pass that matches your target exam timeline. All passes include unlimited dictations, backspace lock simulations, and Kruti Dev support.
          </p>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="pricing-cards-grid">
        {syncedPlans.map((plan) => {
          const isPro = plan.popular || plan.id === 'plan-12mo';
          return (
            <div key={plan.id} className={`saas-card pricing-plan-card ${isPro ? 'pro-highlight' : ''}`}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', marginBottom: '6px' }}>
                <h3 className="plan-name" style={{ margin: 0, paddingRight: 0 }}>{plan.name}</h3>
                {plan.badge && (
                  <span className={`badge ${plan.popular ? 'badge-amber' : 'badge-blue'}`} style={{ flexShrink: 0, marginTop: '2px' }}>
                    {plan.badge}
                  </span>
                )}
              </div>
              <p className="plan-desc">{plan.description}</p>
              
              <div className="plan-price-block">
                <span className="currency">₹</span>
                <span className="amount font-mono">{plan.price}</span>
                <span className="duration text-muted">/ {plan.duration}</span>
              </div>

              <div className="plan-divider" />

              <ul className="plan-features-list">
                {plan.features.map((feat, i) => (
                  <li key={i}>
                    <CheckCircle2 size={16} className="text-emerald check-feat" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="plan-footer-cta">
                <button 
                  className={`btn ${isPro ? 'btn-primary' : 'btn-secondary'} w-full`}
                  onClick={() => {
                    if (onSelectPlan) onSelectPlan(plan.id);
                    if (onOpenCheckout) onOpenCheckout(plan.id);
                  }}
                >
                  <Crown size={16} className={isPro ? 'text-amber' : ''} />
                  <span>Activate with UPI (₹{plan.price})</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
