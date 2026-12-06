import React from 'react';

/**
 * Full-screen Warm Editorial workspace loader for auth/route suspense.
 */
export default function EditorialLoader({ caption = 'Loading exam workspace...' }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: '#FBF8F3',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '14px',
        padding: '24px',
        boxSizing: 'border-box',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
      }}
    >
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '10px',
          backgroundColor: '#FFFFFF',
          border: '1px solid #EAE4DC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(35, 20, 24, 0.05)'
        }}
      >
        <img
          src="/assets/logo-big-s.png"
          alt="Shorthand Plus"
          style={{ width: '24px', height: '24px', objectFit: 'contain' }}
        />
      </div>

      <div
        style={{
          width: '160px',
          height: '3px',
          backgroundColor: '#EAE4DC',
          borderRadius: '9999px',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        <div
          style={{
            width: '64px',
            height: '100%',
            backgroundColor: '#231418',
            borderRadius: '9999px',
            animation: 'editorialSlide 1.2s ease-in-out infinite'
          }}
        />
      </div>

      <span
        style={{
          fontSize: '12.5px',
          fontWeight: 500,
          color: '#7A675E',
          letterSpacing: '-0.01em'
        }}
      >
        {caption}
      </span>
    </div>
  );
}

/**
 * Reusable Warm Editorial card skeleton for data-fetching states.
 */
export function EditorialCardSkeleton({ style = {} }) {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #EAE4DC',
        borderRadius: '14px',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        ...style
      }}
    >
      <div
        style={{
          width: '42%',
          height: '12px',
          borderRadius: '6px',
          backgroundColor: '#F5EFE6',
          animation: 'editorialPulse 1.5s ease-in-out infinite'
        }}
      />
      <div
        style={{
          width: '86%',
          height: '14px',
          borderRadius: '6px',
          backgroundColor: '#F5EFE6',
          animation: 'editorialPulse 1.5s ease-in-out infinite 0.15s'
        }}
      />
      <div
        style={{
          width: '64%',
          height: '12px',
          borderRadius: '6px',
          backgroundColor: '#F5EFE6',
          animation: 'editorialPulse 1.5s ease-in-out infinite 0.3s'
        }}
      />
    </div>
  );
}

