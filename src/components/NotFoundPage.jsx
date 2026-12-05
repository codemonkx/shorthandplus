import React from 'react';
import { ArrowLeft } from 'lucide-react';

/**
 * Warm Editorial 404 Not Found page for unknown routes.
 */
export default function NotFoundPage({
  user,
  onGoBack,
  onNavigateDashboard,
  onNavigateHome
}) {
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

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#FBF8F3',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        boxSizing: 'border-box',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #EAE4DC',
          borderRadius: '16px',
          padding: '32px',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(35, 20, 24, 0.04)',
          boxSizing: 'border-box'
        }}
      >
        <span
          className="font-mono"
          style={{
            display: 'inline-block',
            backgroundColor: '#F5EFE6',
            border: '1px solid #E2DCD3',
            color: '#231418',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            padding: '4px 12px',
            borderRadius: '9999px',
            marginBottom: '16px'
          }}
        >
          ERROR 404 • ROUTE NOT FOUND
        </span>

        <h1
          style={{
            fontSize: '22px',
            fontWeight: 700,
            color: '#231418',
            marginTop: 0,
            marginBottom: '8px',
            lineHeight: 1.3
          }}
        >
          Page Not Found in Exam Registry
        </h1>

        <p
          style={{
            fontSize: '13.5px',
            color: '#7A675E',
            lineHeight: 1.55,
            marginTop: 0,
            marginBottom: '24px'
          }}
        >
          The link may have expired or the address was typed incorrectly. Return to your active workspace to continue.
        </p>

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
      </div>
    </div>
  );
}
