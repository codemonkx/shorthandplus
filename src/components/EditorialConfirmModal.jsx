import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

const confirmListeners = new Set();

export function showEditorialConfirm({
  title = 'Confirm Action',
  subtitle = '',
  message = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger'
}) {
  return new Promise((resolve) => {
    const request = {
      title,
      subtitle,
      message,
      confirmLabel,
      cancelLabel,
      variant,
      resolve
    };
    if (confirmListeners.size === 0) {
      resolve(false);
      return;
    }
    confirmListeners.forEach((listener) => listener(request));
  });
}

export default function EditorialConfirmModal() {
  const [activeRequest, setActiveRequest] = useState(null);

  useEffect(() => {
    const listener = (req) => {
      setActiveRequest(req);
    };
    confirmListeners.add(listener);
    return () => {
      confirmListeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (!activeRequest) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        activeRequest.resolve(false);
        setActiveRequest(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [activeRequest]);

  if (!activeRequest) return null;

  const isDanger = activeRequest.variant === 'danger';

  const handleClose = (confirmed) => {
    const { resolve } = activeRequest;
    setActiveRequest(null);
    resolve(confirmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => handleClose(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9998,
        backgroundColor: 'rgba(35, 20, 24, 0.45)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #EAE4DC',
          borderRadius: '16px',
          boxShadow: '0 20px 50px rgba(35, 20, 24, 0.16)',
          maxWidth: '460px',
          width: '100%',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            padding: '16px 20px',
            backgroundColor: isDanger ? '#FAF8F5' : '#FFFFFF',
            borderBottom: '1px solid #EFEAE2'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '9px',
                backgroundColor: isDanger ? '#FCEEEE' : '#F5EFE6',
                color: isDanger ? '#991B1B' : '#231418',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              {isDanger ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
            </div>
            <div style={{ minWidth: 0 }}>
              <h3
                style={{
                  margin: 0,
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#231418',
                  lineHeight: 1.3
                }}
              >
                {activeRequest.title}
              </h3>
              {activeRequest.subtitle && (
                <p
                  style={{
                    margin: '2px 0 0',
                    fontSize: '12px',
                    color: '#7A675E',
                    lineHeight: 1.35
                  }}
                >
                  {activeRequest.subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleClose(false)}
            aria-label="Close confirmation"
            style={{
              background: 'transparent',
              border: 'none',
              padding: '4px',
              color: '#7A675E',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '18px 20px' }}>
          <p
            style={{
              margin: 0,
              fontSize: '13.5px',
              color: '#3D2E32',
              lineHeight: 1.55,
              whiteSpace: 'pre-line'
            }}
          >
            {activeRequest.message}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '10px',
            padding: '14px 20px',
            borderTop: '1px solid #EFEAE2',
            backgroundColor: '#FAF8F5'
          }}
        >
          <button
            type="button"
            onClick={() => handleClose(false)}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E0D8',
              color: '#231418',
              borderRadius: '9999px',
              padding: '8px 16px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {activeRequest.cancelLabel}
          </button>

          <button
            type="button"
            onClick={() => handleClose(true)}
            style={{
              backgroundColor: isDanger ? '#991B1B' : '#231418',
              border: 'none',
              color: '#FAF6F0',
              borderRadius: '9999px',
              padding: '8px 18px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {activeRequest.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

