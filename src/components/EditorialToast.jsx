import React, { useState, useEffect, useCallback } from 'react';
import { Check, AlertCircle, X } from 'lucide-react';

const toastListeners = new Set();

export function showEditorialToast({ title, message, variant = 'success', duration = 4000 }) {
  const id = `editorial-toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const payload = {
    id,
    title: title || (variant === 'warning' || variant === 'error' ? 'Notice' : 'Success'),
    message: message || '',
    variant,
    duration
  };
  toastListeners.forEach((listener) => listener(payload));
  return id;
}

export function useToast() {
  return { showToast: showEditorialToast };
}

export default function EditorialToast() {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const handleToast = (toast) => {
      setToasts((prev) => [...prev.slice(-3), toast]);
      if (toast.duration > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== toast.id));
        }, toast.duration);
      }
    };
    toastListeners.add(handleToast);
    return () => {
      toastListeners.delete(handleToast);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '380px',
        width: 'calc(100vw - 48px)',
        pointerEvents: 'none'
      }}
    >
      {toasts.map((toast) => {
        const isAlert = toast.variant === 'warning' || toast.variant === 'error';
        return (
          <div
            key={toast.id}
            role="status"
            style={{
              pointerEvents: 'auto',
              backgroundColor: '#FFFFFF',
              border: '1px solid #EAE4DC',
              borderRadius: '14px',
              padding: '14px 16px',
              boxShadow: '0 14px 34px rgba(35, 20, 24, 0.14)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px'
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '9px',
                backgroundColor: isAlert ? '#FCEEEE' : '#F5EFE6',
                color: isAlert ? '#991B1B' : '#231418',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              {isAlert ? <AlertCircle size={16} /> : <Check size={16} />}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: '#231418',
                  lineHeight: 1.35
                }}
              >
                {toast.title}
              </div>
              {toast.message && (
                <div
                  style={{
                    fontSize: '12.5px',
                    color: '#7A675E',
                    lineHeight: 1.45,
                    marginTop: '2px',
                    whiteSpace: 'pre-line'
                  }}
                >
                  {toast.message}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Close notification"
              style={{
                background: 'transparent',
                border: 'none',
                padding: '2px',
                color: '#7A675E',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#231418'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#7A675E'; }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

