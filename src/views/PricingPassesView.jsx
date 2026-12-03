import React from 'react';
import { Check, Crown } from 'lucide-react';
import { PRICING_PLANS } from '../data/mockData';

const CORE_TIMELINE_IDS = new Set(['plan-1day', 'plan-1mo', 'plan-6mo', 'plan-12mo']);

export default function PricingPassesView({ user, courses = [], onSelectPlan, onOpenCheckout }) {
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

  const timelinePlans = syncedPlans.filter((p) => CORE_TIMELINE_IDS.has(p.id));
  const specializedPlans = syncedPlans.filter((p) => !CORE_TIMELINE_IDS.has(p.id));

  const isSubActive = user?.subscription?.status === 'Active';
  const activePlanName = String(user?.subscription?.plan || '').trim();
  const activeDays = user?.subscription?.daysRemaining ?? 0;

  const isPlanActive = (plan) => {
    if (!isSubActive || !activePlanName) return false;
    if (user?.subscription?.planId && user.subscription.planId === plan.id) return true;
    const subLower = activePlanName.toLowerCase();
    const planLower = String(plan.name || '').toLowerCase();
    if (subLower === planLower) return true;
    if (plan.id === 'plan-12mo' && (subLower.includes('annual') || subLower.includes('12-month'))) return true;
    if (plan.id === 'plan-6mo' && (subLower.includes('6-month') || subLower.includes('scholar'))) return true;
    if (plan.id === 'plan-1mo' && (subLower.includes('monthly') || subLower.includes('1-month'))) return true;
    if (plan.id === 'plan-1day' && (subLower.includes('1-day') || subLower.includes('sprint'))) return true;
    if (plan.id === 'plan-patna-hc' && subLower.includes('patna')) return true;
    if (plan.id === 'plan-jharkhand-hc' && subLower.includes('jharkhand')) return true;
    if (plan.id === 'plan-pitman' && subLower.includes('pitman')) return true;
    return false;
  };

  const renderPlanCard = (plan) => {
    const isPopular = Boolean(plan.popular || plan.id === 'plan-1mo');
    const isCurrentActive = isPlanActive(plan);

    return (
      <div
        key={plan.id}
        style={{
          backgroundColor: '#FFFFFF',
          border: isPopular ? '1.5px solid #231418' : '1px solid #EAE4DC',
          borderRadius: '14px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 1px 2px rgba(35, 20, 24, 0.03)'
        }}
      >
        {/* Title + Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '8px',
            minHeight: '42px'
          }}
        >
          <h3
            style={{
              fontFamily: 'inherit',
              fontSize: '15.5px',
              fontWeight: 700,
              lineHeight: 1.35,
              color: '#231418',
              margin: 0
            }}
          >
            {plan.name}
          </h3>
          {plan.badge && (
            <span
              style={{
                flexShrink: 0,
                backgroundColor: isPopular ? '#231418' : '#F5EFE6',
                color: isPopular ? '#FAF6F0' : '#7A675E',
                border: isPopular ? '1px solid #231418' : '1px solid #E2DCD3',
                borderRadius: '9999px',
                padding: '2px 9px',
                fontSize: '10.5px',
                fontWeight: 600,
                whiteSpace: 'nowrap'
              }}
            >
              {plan.badge}
            </span>
          )}
        </div>

        {/* 2-Line Description */}
        <p
          style={{
            fontSize: '12.5px',
            lineHeight: 1.5,
            color: '#7A675E',
            minHeight: '38px',
            marginTop: '6px',
            marginBottom: '14px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {plan.description}
        </p>

        {/* Price Row */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '14px' }}>
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#231418' }}>₹</span>
          <span className="font-mono" style={{ fontSize: '28px', fontWeight: 800, color: '#231418', lineHeight: 1 }}>
            {plan.price}
          </span>
          <span style={{ fontSize: '12px', color: '#7A675E', marginLeft: '2px' }}>
            / {plan.duration}
          </span>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', backgroundColor: '#EFEAE2', marginBottom: '14px' }} />

        {/* Feature Checklist */}
        <ul
          style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            flex: 1
          }}
        >
          {plan.features.map((feat, i) => (
            <li
              key={i}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                fontSize: '12.5px',
                lineHeight: 1.45,
                color: '#3D2E32'
              }}
            >
              <Check size={14} style={{ color: '#7A675E', flexShrink: 0, marginTop: '3px' }} />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        {/* Pinned Bottom Action */}
        <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
          {isCurrentActive ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                backgroundColor: '#F5EFE6',
                border: '1px solid #E2DCD3',
                color: '#231418',
                borderRadius: '10px',
                padding: '10px 12px',
                fontSize: '12.5px',
                fontWeight: 600,
                width: '100%',
                boxSizing: 'border-box',
                whiteSpace: 'nowrap'
              }}
            >
              <Check size={14} style={{ color: '#231418', flexShrink: 0 }} />
              <span>Active Plan • {activeDays}d Remaining</span>
            </div>
          ) : (
            <button
              type="button"
              className={isPopular ? 'pricing-cta-solid' : 'pricing-cta-outline'}
              onClick={() => {
                if (onSelectPlan) onSelectPlan(plan.id);
                if (onOpenCheckout) onOpenCheckout(plan.id);
              }}
            >
              <Crown size={14} style={{ flexShrink: 0 }} />
              <span>Activate with UPI (₹{plan.price})</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="pricing-passes-editorial-root"
      style={{
        backgroundColor: '#FBF8F3',
        color: '#231418',
        minHeight: '100%',
        width: '100%',
        maxWidth: '1400px',
        margin: '0 auto',
        padding: 0
      }}
    >
      {/* Compact Active-Plan Top Status Strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '20px'
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#F5EFE6',
            border: '1px solid #E2DCD3',
            color: '#231418',
            borderRadius: '9999px',
            padding: '6px 14px',
            fontSize: '12.5px',
            fontWeight: 600
          }}
        >
          <Crown size={13} style={{ color: '#231418', flexShrink: 0 }} />
          <span>
            {isSubActive && activePlanName
              ? `Active Plan: ${activePlanName} • ${activeDays} Days Remaining`
              : 'Select a Skill Pass to Unlock Full Exam Vault'}
          </span>
        </div>

        <span style={{ fontSize: '13px', color: '#7A675E', fontWeight: 500 }}>
          Instant UPI activation • Zero processing fees
        </span>
      </div>

      {/* Section 1: Test Series & Speed Passes (4-Column Grid) */}
      <div className="pricing-timeline-grid">
        {timelinePlans.map(renderPlanCard)}
      </div>

      {/* Section 2: High Court Specials & Foundation Courses (3-Column Grid) */}
      {specializedPlans.length > 0 && (
        <section>
          <h2
            style={{
              fontFamily: 'inherit',
              fontSize: '15px',
              fontWeight: 700,
              color: '#231418',
              margin: '0 0 14px'
            }}
          >
            Specialized Exam Batches &amp; Courses
          </h2>
          <div className="pricing-specials-grid">
            {specializedPlans.map(renderPlanCard)}
          </div>
        </section>
      )}
    </div>
  );
}
