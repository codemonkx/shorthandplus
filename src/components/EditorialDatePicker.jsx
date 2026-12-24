import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';

function parseIsoDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
}

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(iso) {
  const dt = parseIsoDate(iso);
  if (!dt) return 'DD/MM/YYYY';
  const d = String(dt.getDate()).padStart(2, '0');
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}/${dt.getFullYear()}`;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function EditorialDatePicker({ value = '', onChange, style = {} }) {
  const parsed = parseIsoDate(value);
  const initialRefDate = parsed || new Date();

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialRefDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialRefDate.getMonth());
  const containerRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    if (open) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleEsc);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const handleToggle = () => {
    if (!open && parsed) {
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
    setOpen((prev) => !prev);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  // Build 6-week Monday-first calendar grid
  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const mondayOffset = (firstOfMonth.getDay() + 6) % 7;
  const gridStart = new Date(viewYear, viewMonth, 1 - mondayOffset);
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const dt = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    cells.push({
      date: dt,
      iso: toIsoDate(dt),
      inMonth: dt.getMonth() === viewMonth
    });
  }

  const todayIso = toIsoDate(new Date());

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      <button
        type="button"
        onClick={handleToggle}
        style={{
          width: '100%',
          backgroundColor: '#FFFFFF',
          color: value ? '#231418' : '#8A7B7E',
          border: open ? '1px solid #991B1B' : '1px solid #DFD4C6',
          borderRadius: '10px',
          padding: '8px 12px',
          fontSize: '13px',
          fontWeight: 500,
          fontFamily: "'JetBrains Mono', monospace",
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          boxSizing: 'border-box',
          transition: 'border-color 0.15s ease',
          ...style
        }}
      >
        <span>{formatDisplayDate(value)}</span>
        <CalendarIcon size={15} style={{ color: '#7A675E', flexShrink: 0 }} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            width: '272px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #DFD4C6',
            borderRadius: '14px',
            boxShadow: '0 14px 36px rgba(35, 20, 24, 0.14)',
            padding: '14px',
            zIndex: 9999,
            boxSizing: 'border-box'
          }}
        >
          {/* Month Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#231418' }}>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid #EDE5DA',
                  backgroundColor: '#FAF7F2',
                  color: '#231418',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid #EDE5DA',
                  backgroundColor: '#FAF7F2',
                  color: '#231418',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Weekday Labels */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px', marginBottom: '4px', textAlign: 'center' }}>
            {WEEKDAYS.map((w, idx) => (
              <span key={idx} style={{ fontSize: '10.5px', fontWeight: 700, color: '#8A7B7E', padding: '4px 0' }}>
                {w}
              </span>
            ))}
          </div>

          {/* Day Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '2px' }}>
            {cells.map((cell) => {
              const isSelected = value === cell.iso;
              const isToday = todayIso === cell.iso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    onChange(cell.iso);
                    setOpen(false);
                  }}
                  style={{
                    height: '32px',
                    borderRadius: '8px',
                    border: isToday && !isSelected ? '1px solid #231418' : '1px solid transparent',
                    backgroundColor: isSelected ? '#991B1B' : 'transparent',
                    color: isSelected ? '#FFFFFF' : cell.inMonth ? '#231418' : '#B8ACA4',
                    fontSize: '12px',
                    fontWeight: isSelected || isToday ? 700 : 500,
                    fontFamily: "'JetBrains Mono', monospace",
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'background-color 0.12s ease'
                  }}
                >
                  {cell.date.getDate()}
                </button>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #EDE5DA' }}>
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              style={{ background: 'none', border: 'none', fontSize: '12px', fontWeight: 600, color: '#7A675E', cursor: 'pointer', padding: '4px 6px' }}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => {
                const now = new Date();
                setViewYear(now.getFullYear());
                setViewMonth(now.getMonth());
                onChange(toIsoDate(now));
                setOpen(false);
              }}
              style={{ background: '#FAF7F2', border: '1px solid #E8DFD3', borderRadius: '9999px', fontSize: '11.5px', fontWeight: 700, color: '#991B1B', cursor: 'pointer', padding: '4px 12px' }}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
