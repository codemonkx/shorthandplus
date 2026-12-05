import React from 'react';
import { ArrowLeft } from 'lucide-react';

/**
 * Warm Editorial 404 Not Found page styled as an untranscribed stenography pad & forensic diff.
 */
export default function NotFoundPage({
  user,
  onGoBack,
  onNavigateDashboard,
  onNavigateHome,
  onNavigateTab
}) {
  const currentPath =
    typeof window !== 'undefined' && window.location?.pathname
      ? window.location.pathname
      : '/unknown';

  const handleGoBack = () => {
    if (onGoBack) {
      onGoBack();
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = user ? '/online-classes' : '/';
    }
  };

  const handlePrimary = () => {
    if (user) {
      if (onNavigateDashboard) onNavigateDashboard();
      else window.location.href = '/online-classes';
    } else if (onNavigateHome) {
      onNavigateHome();
    } else {
      window.location.href = '/';
    }
  };

  const quickLinks = [
    { label: 'Online Class', tab: 'online-classes', path: '/online-classes' },
    { label: 'Steno Vault', tab: 'tests', path: '/tests' },
    { label: 'Typing Studio', tab: 'typing-studio', path: '/typing' },
    { label: 'Scorecards', tab: 'results', path: '/results' }
  ];

  const handleQuickJump = (item) => {
    if (onNavigateTab) {
      onNavigateTab(item.tab);
    } else {
      window.location.href = item.path;
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#FBF8F3',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        boxSizing: 'border-box',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
      }}
    >
      {/* Top Brand Link */}
      <button
        type="button"
        onClick={() => (onNavigateHome ? onNavigateHome() : (window.location.href = '/'))}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '9px',
          background: 'transparent',
          border: 'none',
          padding: 0,
          marginBottom: '18px',
          cursor: 'pointer'
        }}
      >
        <div
          style={{
            width: '26px',
            height: '26px',
            borderRadius: '7px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #EAE4DC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
          }}
        >
          <img
            src="/assets/logo-big-s.png"
            alt="Shorthand Plus"
            style={{ width: '18px', height: '18px', objectFit: 'contain' }}
          />
        </div>
        <span
          style={{
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: '#231418'
          }}
        >
          SHORTHAND PLUS <span style={{ color: '#7A675E' }}>• GAYA</span>
        </span>
      </button>

      {/* Ruled Stenography Pad Card */}
      <div
        style={{
          width: '100%',
          maxWidth: '580px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #EAE4DC',
          borderRadius: '18px',
          boxShadow: '0 10px 30px rgba(35, 20, 24, 0.05)',
          overflow: 'hidden',
          position: 'relative',
          boxSizing: 'border-box'
        }}
      >
        {/* Subtle Horizontal Ruled Lines */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, #F5F1EB 32px)',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
        {/* Subtle Stenography Center Margin Line */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            width: '1px',
            backgroundColor: 'rgba(153, 27, 27, 0.14)',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />

        {/* Top Folio Strip */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '12px 24px',
            backgroundColor: '#FAF8F5',
            borderBottom: '1px solid #EAE4DC',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }}
        >
          <span
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
              fontSize: '11px',
              fontWeight: 700,
              color: '#7A675E',
              letterSpacing: '0.04em'
            }}
          >
            FOLIO NO. 404 • DIFF ENGINE
          </span>
          <span
            style={{
              backgroundColor: '#FCEEEE',
              color: '#991B1B',
              fontSize: '10.5px',
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: '9999px',
              letterSpacing: '0.03em'
            }}
          >
            100% OMISSION ERROR
          </span>
        </div>

        {/* Padded Body */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            padding: '32px 32px 28px',
            textAlign: 'center'
          }}
        >
          {/* Animated Pitman Shorthand SVG */}
          <svg
            width="190"
            height="58"
            viewBox="0 0 190 58"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            style={{ display: 'block', margin: '0 auto 12px' }}
          >
            {/* Initial hook + smooth geometric Pitman curve */}
            <path
              d="M 16 32 C 12 24, 22 18, 28 24 C 36 32, 48 42, 68 38 C 82 35, 92 22, 106 16"
              stroke="#231418"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: 140,
                strokeDashoffset: 140,
                animation: 'pitmanDraw 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards'
              }}
            />
            {/* Double-length downward Pitman stroke + upward flick */}
            <path
              d="M 114 14 C 124 22, 134 38, 146 46 C 154 51, 166 42, 174 26"
              stroke="#231418"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                strokeDasharray: 110,
                strokeDashoffset: 110,
                animation: 'pitmanDraw 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.25s forwards'
              }}
            />
            {/* Secondary light stroke */}
            <path
              d="M 164 16 L 178 16"
              stroke="#7A675E"
              strokeWidth="2"
              strokeLinecap="round"
              style={{
                strokeDasharray: 20,
                strokeDashoffset: 20,
                animation: 'pitmanDraw 0.4s ease-out 0.7s forwards'
              }}
            />
            {/* Heavy vowel accent dot */}
            <circle
              cx="56"
              cy="22"
              r="3.2"
              fill="#991B1B"
              style={{
                opacity: 0,
                animation: 'pitmanDotPop 0.35s ease-out 0.65s forwards'
              }}
            />
          </svg>

          {/* Display 404 */}
          <div
            style={{
              fontSize: '52px',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: '#231418',
              lineHeight: 1
            }}
          >
            404
          </div>

          {/* Editorial Headline */}
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 700,
              color: '#231418',
              marginTop: '8px',
              marginBottom: 0,
              lineHeight: 1.3
            }}
          >
            This outline wasn&apos;t in the{' '}
            <span
              style={{
                fontFamily: 'Georgia, serif',
                fontStyle: 'italic',
                color: '#991B1B'
              }}
            >
              dictation
            </span>{' '}
            tape.
          </h1>

          {/* Subtitle */}
          <p
            style={{
              fontSize: '13.5px',
              color: '#7A675E',
              maxWidth: '420px',
              margin: '8px auto 20px',
              lineHeight: 1.55
            }}
          >
            The requested route could not be transcribed from the exam registry. Check the URL or jump back into an active practice desk.
          </p>

          {/* Live Forensic Diff Mistyped Route Box */}
          <div
            style={{
              backgroundColor: '#FAF8F5',
              border: '1px solid #EAE4DC',
              borderRadius: '12px',
              padding: '12px 16px',
              maxWidth: '440px',
              margin: '0 auto 24px',
              textAlign: 'left',
              boxSizing: 'border-box'
            }}
          >
            <div style={{ marginBottom: '6px', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#7A675E',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
                }}
              >
                TRANSCRIBED PATH:
              </span>
              <code
                style={{
                  backgroundColor: '#FCEEEE',
                  color: '#991B1B',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  textDecoration: 'line-through',
                  wordBreak: 'break-all'
                }}
              >
                {currentPath}
              </code>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#7A675E',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
                }}
              >
                VALID REGISTRY:
              </span>
              <code
                style={{
                  backgroundColor: '#F5EFE6',
                  color: '#231418',
                  padding: '2px 8px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600
                }}
              >
                /online-classes
              </code>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div
            style={{
              display: 'flex',
              gap: '10px',
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}
          >
            <button
              type="button"
              onClick={handleGoBack}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E0D8',
                color: '#231418',
                borderRadius: '10px',
                padding: '10px 16px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'border-color 150ms ease, background-color 150ms ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#231418';
                e.currentTarget.style.backgroundColor = '#FAF8F5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#E5E0D8';
                e.currentTarget.style.backgroundColor = '#FFFFFF';
              }}
            >
              <ArrowLeft size={14} />
              <span>Go Back</span>
            </button>

            <button
              type="button"
              onClick={handlePrimary}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#231418',
                color: '#FAF6F0',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background-color 150ms ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#362026';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#231418';
              }}
            >
              {user ? 'Go to Dashboard' : 'Back to Home'}
            </button>
          </div>

          {/* Quick-Jump Workspace Links */}
          <div
            style={{
              borderTop: '1px solid #EFEAE2',
              paddingTop: '16px',
              marginTop: '22px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap'
            }}
          >
            {quickLinks.map((item) => (
              <button
                key={item.tab}
                type="button"
                onClick={() => handleQuickJump(item)}
                style={{
                  backgroundColor: '#FAF8F5',
                  border: '1px solid #E5E0D8',
                  borderRadius: '9999px',
                  padding: '5px 12px',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#231418',
                  cursor: 'pointer',
                  transition: 'background-color 150ms ease, border-color 150ms ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#F5EFE6';
                  e.currentTarget.style.borderColor = '#231418';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#FAF8F5';
                  e.currentTarget.style.borderColor = '#E5E0D8';
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
