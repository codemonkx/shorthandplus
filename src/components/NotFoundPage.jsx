import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowLeft, ArrowRight, Video, Headphones, Keyboard, BarChart3 } from 'lucide-react';

const BG_GLYPHS = [
  {
    id: 'g1',
    top: '12%',
    left: '6%',
    width: 140,
    height: 72,
    depth: 18,
    duration: '7s',
    d: 'M 10 50 C 28 12, 74 10, 128 38'
  },
  {
    id: 'g2',
    top: '18%',
    right: '8%',
    width: 120,
    height: 90,
    depth: -22,
    duration: '8.5s',
    d: 'M 18 18 C 44 12, 46 42, 26 48 C 44 62, 78 72, 108 62'
  },
  {
    id: 'g3',
    top: '54%',
    left: '3%',
    width: 110,
    height: 80,
    depth: 26,
    duration: '9.5s',
    d: 'M 16 64 C 24 26, 62 16, 94 28'
  },
  {
    id: 'g4',
    bottom: '14%',
    left: '14%',
    width: 150,
    height: 64,
    depth: -16,
    duration: '7.8s',
    d: 'M 12 24 C 48 54, 96 48, 138 18'
  },
  {
    id: 'g5',
    bottom: '16%',
    right: '7%',
    width: 130,
    height: 84,
    depth: 24,
    duration: '8.2s',
    d: 'M 20 20 C 50 18, 72 48, 114 68'
  },
  {
    id: 'g6',
    top: '42%',
    right: '4%',
    width: 96,
    height: 96,
    depth: -18,
    duration: '10s',
    d: 'M 24 14 C 14 44, 44 76, 80 68'
  },
  {
    id: 'g7',
    top: '28%',
    left: '44%',
    width: 110,
    height: 60,
    depth: 14,
    duration: '9s',
    d: 'M 14 38 C 36 16, 72 16, 98 42'
  }
];

/**
 * Full-viewport interactive Warm Editorial 404 page featuring floating parallax
 * Pitman shorthand glyphs and an interactive animated SVG Steno & Dictation Machine.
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

  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [stampPulse, setStampPulse] = useState(false);
  const [stampCount, setStampCount] = useState(0);
  const stampTimerRef = useRef(null);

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

  const triggerStamp = useCallback(() => {
    setStampCount((c) => c + 1);
    setStampPulse(false);
    requestAnimationFrame(() => {
      setStampPulse(true);
    });
    if (stampTimerRef.current) clearTimeout(stampTimerRef.current);
    stampTimerRef.current = setTimeout(() => {
      setStampPulse(false);
    }, 650);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      triggerStamp();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (stampTimerRef.current) clearTimeout(stampTimerRef.current);
    };
  }, [triggerStamp]);

  const handleMouseMove = (e) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
    setMouse({ x: nx, y: ny });
  };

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

  return (
    <div
      onMouseMove={handleMouseMove}
      style={{
        minHeight: '100vh',
        width: '100%',
        backgroundColor: '#FBF8F3',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        position: 'relative',
        fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
        boxSizing: 'border-box'
      }}
    >
      {/* Floating Parallax Pitman Shorthand Background Glyphs */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
          zIndex: 1
        }}
      >
        {BG_GLYPHS.map((g) => (
          <div
            key={g.id}
            style={{
              position: 'absolute',
              top: g.top,
              left: g.left,
              right: g.right,
              bottom: g.bottom,
              transform: `translate3d(${mouse.x * g.depth}px, ${mouse.y * g.depth}px, 0)`,
              transition: 'transform 160ms ease-out'
            }}
          >
            <svg
              width={g.width}
              height={g.height}
              viewBox={`0 0 ${g.width} ${g.height}`}
              fill="none"
              style={{
                animation: `stenoFloatSlow ${g.duration} ease-in-out infinite`
              }}
            >
              <path
                d={g.d}
                stroke="#E4DDD3"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </svg>
          </div>
        ))}
      </div>

      {/* Full-Width Top Header Bar */}
      <header
        style={{
          width: '100%',
          padding: '16px 40px',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid #EAE4DC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          zIndex: 10,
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
              padding: '9px 16px',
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

      {/* Main 2-Column Workspace */}
      <main
        className="notfound-split-grid"
        style={{
          flex: 1,
          width: '100%',
          maxWidth: '1380px',
          margin: '0 auto',
          padding: '24px 40px',
          zIndex: 5,
          boxSizing: 'border-box'
        }}
      >
        {/* Left Column — Editorial Typography & Direct Workspace Links */}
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
              fontSize: 'clamp(76px, 8.5vw, 118px)',
              fontWeight: 800,
              lineHeight: 0.95,
              letterSpacing: '-0.05em',
              color: '#231418',
              margin: '14px 0 12px'
            }}
          >
            404
          </div>

          <h1
            style={{
              fontSize: 'clamp(24px, 2.5vw, 34px)',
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
              maxWidth: '480px',
              marginTop: '10px',
              marginBottom: 0
            }}
          >
            The URL you entered isn&apos;t registered in the exam engine. Use the quick links below to return to your live classroom or practice studio.
          </p>

          {/* Mistyped URL Strip */}
          <div
            style={{
              marginTop: '20px',
              padding: '10px 14px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #EAE4DC',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              maxWidth: '480px',
              flexWrap: 'wrap',
              boxSizing: 'border-box'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', minWidth: 0 }}>
              <span
                className="font-mono"
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#7A675E'
                }}
              >
                REQUESTED:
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

          {/* Compact 2x2 Workspace Card Grid */}
          <div
            style={{
              marginTop: '18px',
              maxWidth: '480px',
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: '10px'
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
                    padding: '13px 14px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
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
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      backgroundColor: '#F5EFE6',
                      color: '#231418',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Icon size={14} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '12.5px',
                        fontWeight: 700,
                        color: '#231418',
                        lineHeight: 1.25
                      }}
                    >
                      {item.label}
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: '#7A675E',
                        marginTop: '2px',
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

        {/* Right Column — Interactive Animated Vector Steno & Dictation Machine */}
        <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div
            onClick={triggerStamp}
            role="button"
            tabIndex={0}
            aria-label="Interactive Steno and Dictation Machine"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerStamp();
              }
            }}
            style={{
              width: '100%',
              maxWidth: '540px',
              margin: '0 auto',
              cursor: 'pointer',
              transform: `perspective(1000px) rotateY(${mouse.x * 7}deg) rotateX(${-mouse.y * 6}deg)`,
              transition: 'transform 140ms ease-out',
              outline: 'none'
            }}
          >
            <svg
              viewBox="0 0 540 440"
              width="100%"
              height="440"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ display: 'block', overflow: 'visible' }}
            >
              <defs>
                <clipPath id="stenoPaperClip">
                  <rect x="135" y="18" width="270" height="216" rx="8" />
                </clipPath>
                <style>{`
                  @keyframes stenoReelSpin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                  }
                  @keyframes stenoPaperScroll {
                    0% { transform: translateY(0px); }
                    100% { transform: translateY(-48px); }
                  }
                  @keyframes stenoStrokeLoop {
                    0% { stroke-dashoffset: 180; }
                    60% { stroke-dashoffset: 0; }
                    100% { stroke-dashoffset: 0; }
                  }
                  @keyframes stenoLedPulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.35; }
                  }
                  .steno-reel-left {
                    transform-origin: 112px 132px;
                    animation: stenoReelSpin 9s linear infinite;
                  }
                  .steno-reel-right {
                    transform-origin: 428px 132px;
                    animation: stenoReelSpin 9s linear infinite;
                  }
                  .steno-paper-feed {
                    animation: stenoPaperScroll 4.5s linear infinite;
                  }
                  .steno-shorthand-stroke {
                    stroke-dasharray: 180;
                    animation: stenoStrokeLoop 3.2s ease-in-out infinite;
                  }
                  .steno-led-dot {
                    animation: stenoLedPulse 1.6s ease-in-out infinite;
                  }
                `}</style>
              </defs>

              {/* Soft Ground Shadow */}
              <ellipse cx="270" cy="408" rx="205" ry="16" fill="rgba(35, 20, 24, 0.08)" />

              {/* Left & Right Dictation Tape Reels */}
              <g>
                {/* Reel Support Arms */}
                <path d="M 112 132 L 154 202" stroke="#231418" strokeWidth="6" strokeLinecap="round" />
                <path d="M 428 132 L 386 202" stroke="#231418" strokeWidth="6" strokeLinecap="round" />

                {/* Left Spinning Reel */}
                <g className="steno-reel-left">
                  <circle cx="112" cy="132" r="34" fill="#FAF6F0" stroke="#231418" strokeWidth="2.5" />
                  <circle cx="112" cy="132" r="24" fill="#F5EFE6" stroke="#EAE4DC" strokeWidth="1.5" />
                  <line x1="112" y1="102" x2="112" y2="162" stroke="#231418" strokeWidth="2" />
                  <line x1="82" y1="132" x2="142" y2="132" stroke="#231418" strokeWidth="2" />
                  <circle cx="112" cy="132" r="7" fill="#991B1B" />
                </g>

                {/* Right Spinning Reel */}
                <g className="steno-reel-right">
                  <circle cx="428" cy="132" r="34" fill="#FAF6F0" stroke="#231418" strokeWidth="2.5" />
                  <circle cx="428" cy="132" r="24" fill="#F5EFE6" stroke="#EAE4DC" strokeWidth="1.5" />
                  <line x1="428" y1="102" x2="428" y2="162" stroke="#231418" strokeWidth="2" />
                  <line x1="398" y1="132" x2="458" y2="132" stroke="#231418" strokeWidth="2" />
                  <circle cx="428" cy="132" r="7" fill="#991B1B" />
                </g>

              </g>

              {/* Upward-Scrolling Ruled Dictation Paper Sheet */}
              <g clipPath="url(#stenoPaperClip)">
                <rect x="135" y="18" width="270" height="216" rx="8" fill="#FFFFFF" stroke="#EAE4DC" strokeWidth="2" />

                <g className="steno-paper-feed">
                  {[42, 66, 90, 114, 138, 162, 186, 210, 234, 258].map((y) => (
                    <line key={y} x1="145" y1={y} x2="395" y2={y} stroke="#F1ECE4" strokeWidth="1.2" />
                  ))}
                  {/* Center Steno Margin Line */}
                  <line x1="270" y1="18" x2="270" y2="280" stroke="rgba(153, 27, 27, 0.16)" strokeWidth="1.2" />

                  {/* Animated Pitman Shorthand Strokes */}
                  <path
                    className="steno-shorthand-stroke"
                    d="M 162 84 C 176 68, 198 68, 212 86 C 226 102, 246 98, 258 78"
                    stroke="#231418"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    className="steno-shorthand-stroke"
                    d="M 284 88 C 296 72, 318 76, 330 98 C 340 112, 360 102, 374 82"
                    stroke="#991B1B"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    className="steno-shorthand-stroke"
                    d="M 168 134 C 190 120, 218 124, 236 144"
                    stroke="#231418"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    className="steno-shorthand-stroke"
                    d="M 286 138 C 308 126, 338 128, 362 146"
                    stroke="#7A675E"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="196" cy="72" r="2.8" fill="#991B1B" />
                  <circle cx="316" cy="126" r="2.6" fill="#231418" />
                </g>

                {/* Pop-up ERROR 404 • UNTRANSCRIBED Ticket on Click/Keypress */}
                <g
                  style={{
                    transform: stampPulse ? 'translateY(-14px)' : 'translateY(14px)',
                    opacity: stampPulse ? 1 : 0.92,
                    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease'
                  }}
                >
                  <rect
                    x="176"
                    y="156"
                    width="188"
                    height="36"
                    rx="8"
                    fill="#FCEEEE"
                    stroke="#991B1B"
                    strokeWidth="1.5"
                  />
                  <text
                    x="270"
                    y="178"
                    textAnchor="middle"
                    fill="#991B1B"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    letterSpacing="0.5"
                  >
                    ERROR 404 • UNTRANSCRIBED
                  </text>
                </g>
              </g>

              {/* Paper Border Outline */}
              <rect x="135" y="18" width="270" height="216" rx="8" fill="none" stroke="#EAE4DC" strokeWidth="2" />

              {/* Platen Roller */}
              <rect x="116" y="218" width="308" height="20" rx="10" fill="#231418" />
              <rect x="128" y="222" width="284" height="4" rx="2" fill="#594A4D" />
              <rect x="102" y="222" width="14" height="12" rx="4" fill="#7A675E" />
              <rect x="424" y="222" width="14" height="12" rx="4" fill="#7A675E" />

              {/* Mouse-Tracking Carriage & Nib Assembly */}
              <g
                style={{
                  transform: `translateX(${mouse.x * 16}px)`,
                  transition: 'transform 110ms ease-out'
                }}
              >
                <rect x="234" y="206" width="72" height="18" rx="6" fill="#F5EFE6" stroke="#231418" strokeWidth="2" />
                <path d="M 270 192 L 262 208 L 278 208 Z" fill="#991B1B" />
                <circle cx="270" cy="214" r="3" fill="#231418" />
              </g>

              {/* Interactive Ink Stamp Arm */}
              <g
                style={{
                  transformOrigin: '412px 236px',
                  transform: stampPulse ? 'rotate(-18deg) translate(-10px, -2px)' : 'rotate(0deg)',
                  transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)'
                }}
              >
                <path d="M 412 236 L 392 190" stroke="#7A675E" strokeWidth="5" strokeLinecap="round" />
                <rect x="372" y="176" width="36" height="14" rx="4" fill="#991B1B" />
              </g>

              {/* Steno Machine Main Espresso Chassis */}
              <path
                d="M 88 238 L 452 238 C 464 238, 474 247, 476 259 L 494 368 C 496 382, 485 394, 470 394 L 70 394 C 55 394, 44 382, 46 368 L 64 259 C 66 247, 76 238, 88 238 Z"
                fill="#231418"
              />

              {/* Warm Sand Inner Deck */}
              <rect x="88" y="254" width="364" height="122" rx="14" fill="#F5EFE6" stroke="#EAE4DC" strokeWidth="1.5" />

              {/* Crimson Typewriter Ribbon Spool Strip */}
              <rect x="116" y="262" width="308" height="10" rx="5" fill="#991B1B" />

              {/* Front Bezel Status LED */}
              <g>
                <rect x="108" y="280" width="146" height="22" rx="11" fill="#FFFFFF" stroke="#EAE4DC" strokeWidth="1.2" />
                <circle className="steno-led-dot" cx="122" cy="291" r="4.5" fill="#991B1B" />
                <text
                  x="133"
                  y="294.5"
                  fill="#231418"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  404 SIGNAL LOST
                </text>
              </g>

              {/* Stamp Counter Pill on Deck */}
              <g>
                <rect x="318" y="280" width="114" height="22" rx="11" fill="#FFFFFF" stroke="#EAE4DC" strokeWidth="1.2" />
                <text
                  x="375"
                  y="294.5"
                  textAnchor="middle"
                  fill="#7A675E"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                >
                  STAMP #{stampCount}
                </text>
              </g>

              {/* Steno Machine Mechanical Keybars (Depress on Click/Keypress) */}
              <g
                style={{
                  transform: stampPulse ? 'translateY(4px)' : 'translateY(0px)',
                  transition: 'transform 120ms ease-out'
                }}
              >
                {/* Top Bank Keys */}
                {[112, 144, 176, 208, 240, 272, 304, 336, 368, 400].map((x, idx) => (
                  <g key={`top-${x}`}>
                    <rect
                      x={x}
                      y="314"
                      width="26"
                      height="24"
                      rx="6"
                      fill={idx === 4 || idx === 5 ? '#991B1B' : '#FFFFFF'}
                      stroke={idx === 4 || idx === 5 ? '#7F1D1D' : '#D8D0C5'}
                      strokeWidth="1.5"
                    />
                  </g>
                ))}
                {/* Bottom Vowel Keys */}
                {[172, 212, 294, 334].map((x) => (
                  <rect
                    key={`bot-${x}`}
                    x={x}
                    y="344"
                    width="34"
                    height="22"
                    rx="7"
                    fill="#231418"
                  />
                ))}
                {/* Center Space/Ribbon Bar */}
                <rect x="252" y="344" width="36" height="22" rx="7" fill="#991B1B" />
              </g>
            </svg>
          </div>

          <p
            style={{
              marginTop: '6px',
              marginBottom: 0,
              fontSize: '12px',
              color: '#7A675E',
              textAlign: 'center',
              fontWeight: 500
            }}
          >
            Click the steno machine or press any key to test the ribbon
          </p>
        </section>
      </main>

      {/* Minimal Full-Width Footer Strip */}
      <footer
        style={{
          width: '100%',
          padding: '12px 40px',
          borderTop: '1px solid #EAE4DC',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          fontSize: '12px',
          color: '#7A675E',
          zIndex: 10,
          boxSizing: 'border-box'
        }}
      >
        <span>Gaya Shorthand Classes • Official Govt Exam Engine</span>
        <span>Status: Route Unregistered (404)</span>
      </footer>
    </div>
  );
}
