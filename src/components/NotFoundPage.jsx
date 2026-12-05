import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight, Video, Headphones, Keyboard, BarChart3, RotateCcw } from 'lucide-react';

const TARGET_LETTERS = ['D', 'A', 'S', 'H', 'B', 'O', 'A', 'R', 'D'];

/**
 * Full-viewport interactive Warm Editorial 404 experience featuring a
 * cursor-reactive Pitman shorthand sketchpad and live keystroke warmup drill.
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

  // --- Canvas Pitman Pad Refs & State ---
  const canvasRef = useRef(null);
  const strokesRef = useRef([]); // Array of { x1, y1, x2, y2, cx, cy, color, width }
  const lastPointRef = useRef(null);
  const pointerRef = useRef(null);
  const hasInteractedRef = useRef(false);
  const animFrameRef = useRef(null);
  const demoProgressRef = useRef(0);
  const [, setPadTick] = useState(0);

  // --- Keystroke Warmup State ---
  const [typedCount, setTypedCount] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [errorFlash, setErrorFlash] = useState(false);
  const [launching, setLaunching] = useState(false);
  const startTimeRef = useRef(null);

  const handleGoBack = () => {
    if (onGoBack) {
      onGoBack();
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = user ? '/online-classes' : '/';
    }
  };

  const handlePrimary = useCallback(() => {
    if (user) {
      if (onNavigateDashboard) onNavigateDashboard();
      else window.location.href = '/online-classes';
    } else if (onNavigateHome) {
      onNavigateHome();
    } else {
      window.location.href = '/';
    }
  }, [user, onNavigateDashboard, onNavigateHome]);

  const quickCards = [
    {
      label: 'Online Class',
      desc: 'Live Google Meet batches',
      tab: 'online-classes',
      path: '/online-classes',
      icon: Video
    },
    {
      label: 'Steno Dictation Vault',
      desc: '80–120 WPM audio tests',
      tab: 'tests',
      path: '/tests',
      icon: Headphones
    },
    {
      label: 'Typing Speed Studio',
      desc: 'SSC & High Court drills',
      tab: 'typing-studio',
      path: '/typing',
      icon: Keyboard
    },
    {
      label: 'Scorecards & History',
      desc: 'Forensic diff logs',
      tab: 'results',
      path: '/results',
      icon: BarChart3
    }
  ];

  const handleQuickJump = (item) => {
    if (onNavigateTab) {
      onNavigateTab(item.tab);
    } else {
      window.location.href = item.path;
    }
  };

  // --- Keystroke Warmup Handler ---
  const processChar = useCallback(
    (char) => {
      if (launching) return;
      const upper = char.toUpperCase();
      if (!/^[A-Z]$/.test(upper)) return;

      const expected = TARGET_LETTERS[typedCount];
      if (upper === expected) {
        if (!startTimeRef.current) {
          startTimeRef.current = performance.now();
        }
        const nextCount = typedCount + 1;
        setTypedCount(nextCount);
        setErrorFlash(false);

        const elapsedMin = Math.max((performance.now() - startTimeRef.current) / 60000, 0.015);
        const computedWpm = Math.min(220, Math.round(nextCount / 5 / elapsedMin));
        setWpm(computedWpm);

        if (nextCount >= TARGET_LETTERS.length) {
          setLaunching(true);
          setTimeout(() => {
            handlePrimary();
          }, 420);
        }
      } else {
        setErrorFlash(true);
        setTimeout(() => setErrorFlash(false), 320);
      }
    },
    [typedCount, launching, handlePrimary]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace') {
        setTypedCount((prev) => Math.max(0, prev - 1));
        return;
      }
      if (e.key.length === 1) {
        processChar(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [processChar]);

  // --- Pitman Canvas Rendering Loop ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const render = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Ruled stenography notebook lines
      ctx.strokeStyle = '#F4F0EA';
      ctx.lineWidth = 1;
      for (let y = 32; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Subtle vertical red center line
      ctx.strokeStyle = 'rgba(153, 27, 27, 0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.stroke();

      if (!hasInteractedRef.current) {
        // Animate initial Pitman shorthand wave
        demoProgressRef.current = Math.min(1, demoProgressRef.current + 0.012);
        const p = demoProgressRef.current;
        const startX = Math.max(36, w * 0.14);
        const endX = Math.min(w - 36, w * 0.86);
        const totalSpan = endX - startX;
        const currentSpan = totalSpan * p;
        const midY = h * 0.56;

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const steps = Math.max(2, Math.floor(currentSpan / 3));
        for (let i = 1; i <= steps; i++) {
          const t0 = (i - 1) / Math.max(1, Math.floor(totalSpan / 3));
          const t1 = i / Math.max(1, Math.floor(totalSpan / 3));
          const x0 = startX + totalSpan * t0;
          const x1 = startX + totalSpan * t1;
          const y0 =
            midY +
            Math.sin(t0 * Math.PI * 3.2) * 26 -
            Math.cos(t0 * Math.PI * 1.5) * 10;
          const y1 =
            midY +
            Math.sin(t1 * Math.PI * 3.2) * 26 -
            Math.cos(t1 * Math.PI * 1.5) * 10;

          const dy = y1 - y0;
          ctx.strokeStyle = dy > 0.35 ? '#991B1B' : '#231418';
          ctx.lineWidth = dy > 0.35 ? 3.4 : 1.8;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }

        if (p > 0.45) {
          ctx.fillStyle = '#991B1B';
          ctx.beginPath();
          ctx.arc(startX + totalSpan * 0.32, midY - 30, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Draw user's quadratic-curve strokes
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const seg of strokesRef.current) {
          ctx.strokeStyle = seg.color;
          ctx.lineWidth = seg.width;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.quadraticCurveTo(seg.cx, seg.cy, seg.x2, seg.y2);
          ctx.stroke();
        }
      }

      // Live circular nib indicator tracking cursor
      if (pointerRef.current) {
        const { x, y } = pointerRef.current;
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#231418';
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const getRelativePoint = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handlePointerMove = (e) => {
    const pt = getRelativePoint(e);
    if (!pt) return;
    pointerRef.current = pt;

    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      strokesRef.current = [];
    }

    const prev = lastPointRef.current;
    if (prev) {
      const dx = pt.x - prev.x;
      const dy = pt.y - prev.y;
      const dist = Math.hypot(dx, dy);
      if (dist >= 2 && dist < 90) {
        const isDownstroke = dy > 0.5;
        strokesRef.current.push({
          x1: prev.x,
          y1: prev.y,
          cx: (prev.x + pt.x) / 2,
          cy: (prev.y + pt.y) / 2,
          x2: pt.x,
          y2: pt.y,
          color: isDownstroke ? '#991B1B' : '#231418',
          width: isDownstroke ? 3.5 : 1.75
        });
        if (strokesRef.current.length > 1400) {
          strokesRef.current.shift();
        }
      }
    }
    lastPointRef.current = pt;
  };

  const handlePointerLeave = () => {
    pointerRef.current = null;
    lastPointRef.current = null;
  };

  const handleClearPad = () => {
    strokesRef.current = [];
    lastPointRef.current = null;
    hasInteractedRef.current = true;
    setPadTick((t) => t + 1);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: '#FBF8F3',
        backgroundImage: 'radial-gradient(#E2DCD3 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        boxSizing: 'border-box'
      }}
    >
      {/* Full-Width Top Bar */}
      <header
        style={{
          width: '100%',
          padding: '14px 36px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #EAE4DC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          boxSizing: 'border-box'
        }}
      >
        <button
          type="button"
          onClick={() => (onNavigateHome ? onNavigateHome() : (window.location.href = '/'))}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '10px',
            background: 'transparent',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              backgroundColor: '#FAF8F5',
              border: '1px solid #EAE4DC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              flexShrink: 0
            }}
          >
            <img
              src="/assets/logo-big-s.png"
              alt="Shorthand Plus"
              style={{ width: '22px', height: '22px', objectFit: 'contain' }}
            />
          </div>
          <div>
            <div
              style={{
                fontSize: '13.5px',
                fontWeight: 800,
                color: '#231418',
                letterSpacing: '0.02em',
                lineHeight: 1.15
              }}
            >
              SHORTHAND PLUS
            </div>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#7A675E',
                letterSpacing: '0.05em',
                marginTop: '1px'
              }}
            >
              CANDIDATE &amp; EXAM ENGINE
            </div>
          </div>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <span
            className="font-mono"
            style={{
              backgroundColor: '#FCEEEE',
              color: '#991B1B',
              fontSize: '11px',
              fontWeight: 700,
              padding: '4px 12px',
              borderRadius: '9999px',
              letterSpacing: '0.04em'
            }}
          >
            HTTP 404 • UNMAPPED ROUTE
          </span>

          <button
            type="button"
            onClick={handlePrimary}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#231418',
              color: '#FAF6F0',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 16px',
              fontSize: '12.5px',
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
            <span>{user ? 'Go to Dashboard' : 'Back to Home'}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </header>

      {/* Main Full-Viewport 2-Column Split Workspace */}
      <main
        style={{
          flex: 1,
          width: '100%',
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '32px 40px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))',
          gap: '36px',
          alignItems: 'center',
          boxSizing: 'border-box'
        }}
      >
        {/* Left Column — Monumental 404, Diagnostics & Quick-Jump Cards */}
        <section>
          <span
            className="font-mono"
            style={{
              display: 'inline-block',
              backgroundColor: '#F5EFE6',
              border: '1px solid #E2DCD3',
              color: '#231418',
              fontSize: '11px',
              fontWeight: 700,
              padding: '5px 12px',
              borderRadius: '9999px',
              letterSpacing: '0.05em'
            }}
          >
            FORENSIC ROUTE DIFF • 0% MATCH
          </span>

          <div
            style={{
              fontSize: 'clamp(72px, 8vw, 112px)',
              fontWeight: 800,
              lineHeight: 0.95,
              letterSpacing: '-0.05em',
              color: '#231418',
              margin: '14px 0 10px'
            }}
          >
            404
          </div>

          <h1
            style={{
              fontSize: 'clamp(24px, 2.6vw, 34px)',
              fontWeight: 700,
              color: '#231418',
              lineHeight: 1.2,
              margin: 0
            }}
          >
            This outline slipped off the{' '}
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

          <p
            style={{
              fontSize: '14.5px',
              color: '#7A675E',
              lineHeight: 1.6,
              maxWidth: '520px',
              marginTop: '10px',
              marginBottom: 0
            }}
          >
            The path you entered isn&apos;t registered in the exam engine. Sketch a shorthand outline on the pad, test your keystroke speed, or jump directly to an active desk below.
          </p>

          {/* Live Mistyped Path Bar */}
          <div
            style={{
              marginTop: '20px',
              padding: '12px 16px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #EAE4DC',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
              <span
                className="font-mono"
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#7A675E',
                  letterSpacing: '0.04em'
                }}
              >
                REQUESTED:
              </span>
              <code
                style={{
                  backgroundColor: '#FCEEEE',
                  color: '#991B1B',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  fontSize: '12.5px',
                  textDecoration: 'line-through',
                  wordBreak: 'break-all'
                }}
              >
                {currentPath}
              </code>
            </div>

            <button
              type="button"
              onClick={handleGoBack}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E0D8',
                color: '#231418',
                borderRadius: '9px',
                padding: '7px 12px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                flexShrink: 0,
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
              <ArrowLeft size={13} />
              <span>Go Back</span>
            </button>
          </div>

          {/* 2x2 Quick-Jump Workspace Grid */}
          <div
            style={{
              marginTop: '20px',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '12px'
            }}
          >
            {quickCards.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => handleQuickJump(item)}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #EAE4DC',
                    borderRadius: '12px',
                    padding: '14px 16px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '11px',
                    transition: 'all 150ms ease',
                    boxSizing: 'border-box'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#231418';
                    e.currentTarget.style.backgroundColor = '#FAF8F5';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#EAE4DC';
                    e.currentTarget.style.backgroundColor = '#FFFFFF';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: '#F5EFE6',
                      color: '#231418',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Icon size={15} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: '#231418',
                        lineHeight: 1.25
                      }}
                    >
                      {item.label}
                    </div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        color: '#7A675E',
                        marginTop: '3px',
                        lineHeight: 1.3
                      }}
                    >
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Column — Interactive Pitman Pen Pad & Live Keystroke Studio */}
        <section
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #EAE4DC',
            borderRadius: '18px',
            boxShadow: '0 14px 36px rgba(35, 20, 24, 0.06)',
            overflow: 'hidden'
          }}
        >
          {/* Zone A — Interactive HTML5 Canvas Pitman Shorthand Sketchpad */}
          <div style={{ position: 'relative', height: '240px', width: '100%', backgroundColor: '#FFFFFF' }}>
            {/* Top Overlay Bar */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                padding: '12px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                zIndex: 2,
                pointerEvents: 'none'
              }}
            >
              <span
                className="font-mono"
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#7A675E',
                  backgroundColor: 'rgba(255, 255, 255, 0.88)',
                  padding: '3px 8px',
                  borderRadius: '6px'
                }}
              >
                INTERACTIVE PITMAN PAD — Move or drag cursor to sketch strokes
              </span>
              <button
                type="button"
                onClick={handleClearPad}
                style={{
                  pointerEvents: 'auto',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5E0D8',
                  color: '#231418',
                  fontSize: '11px',
                  fontWeight: 600,
                  padding: '3px 10px',
                  borderRadius: '9999px',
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
                <RotateCcw size={11} />
                <span>Clear Pad</span>
              </button>
            </div>

            <canvas
              ref={canvasRef}
              onPointerMove={handlePointerMove}
              onPointerDown={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              style={{
                width: '100%',
                height: '100%',
                display: 'block',
                cursor: 'crosshair',
                touchAction: 'none'
              }}
            />
          </div>

          {/* Zone B — Interactive Keystroke Warmup & Mechanical Keycaps */}
          <div
            style={{
              padding: '20px 24px',
              borderTop: '1px solid #EAE4DC',
              backgroundColor: '#FAF8F5'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                marginBottom: '12px'
              }}
            >
              <span
                className="font-mono"
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#7A675E',
                  letterSpacing: '0.04em'
                }}
              >
                LIVE KEYSTROKE WARMUP
              </span>
              <span
                className="font-mono"
                style={{
                  backgroundColor: '#F5EFE6',
                  border: '1px solid #E2DCD3',
                  color: '#231418',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '9999px'
                }}
              >
                {wpm} WPM
              </span>
            </div>

            <div
              style={{
                fontSize: '13.5px',
                color: '#7A675E',
                marginBottom: '14px',
                fontWeight: 500
              }}
            >
              {launching ? (
                <span style={{ color: '#231418', fontWeight: 700 }}>
                  Outline verified — launching workspace...
                </span>
              ) : (
                <>
                  type{' '}
                  <span
                    style={{
                      color: '#231418',
                      fontWeight: 700,
                      backgroundColor: '#F5EFE6',
                      padding: '2px 7px',
                      borderRadius: '6px',
                      border: '1px solid #E2DCD3'
                    }}
                  >
                    dashboard
                  </span>{' '}
                  to launch
                </>
              )}
            </div>

            {/* Mechanical Keycaps Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                flexWrap: 'wrap',
                animation: errorFlash ? 'keycapShake 0.3s ease-in-out' : 'none'
              }}
            >
              {TARGET_LETTERS.map((letter, idx) => {
                const isMatched = idx < typedCount;
                const isNext = idx === typedCount && !launching;
                const isErrorTarget = isNext && errorFlash;

                return (
                  <button
                    key={`${letter}-${idx}`}
                    type="button"
                    onClick={() => processChar(letter)}
                    style={{
                      minWidth: '34px',
                      height: '38px',
                      padding: '0 8px',
                      borderRadius: '8px',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                      fontSize: '13px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 120ms ease',
                      backgroundColor: isMatched
                        ? '#231418'
                        : isErrorTarget
                          ? '#FCEEEE'
                          : '#FFFFFF',
                      color: isMatched
                        ? '#FAF6F0'
                        : isErrorTarget
                          ? '#991B1B'
                          : '#231418',
                      border: isMatched
                        ? '1px solid #231418'
                        : isErrorTarget
                          ? '1px solid #991B1B'
                          : isNext
                            ? '1px solid #231418'
                            : '1px solid #E5E0D8',
                      borderBottom: isMatched
                        ? '3px solid #12090B'
                        : isErrorTarget
                          ? '3px solid #991B1B'
                          : '3px solid #D8D0C5',
                      transform: isMatched ? 'translateY(1px)' : 'none'
                    }}
                  >
                    {letter}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
