import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  Target, 
  ShieldCheck, 
  FileCheck, 
  ChevronRight, 
  Zap, 
  Keyboard, 
  Headphones, 
  Award, 
  TrendingUp,
  BarChart3,
  Calendar,
  Sparkles,
  Video,
  CreditCard,
  RefreshCw,
  ExternalLink,
  Users,
  Bell,
  Radio,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { STENO_TESTS, TYPING_TESTS, ONLINE_CLASSES_DATA } from '../data/mockData';
import api from '../services/api';

export default function DashboardView({ 
  user, 
  onStartTest, 
  onViewResult, 
  onNavigate,
  stenoTests = STENO_TESTS,
  typingTests = TYPING_TESTS,
  transactions = [],
  onlineClasses = [],
  onOpenCheckout
}) {
  const allSteno = stenoTests && stenoTests.length > 0 ? stenoTests : STENO_TESTS;
  const allTyping = typingTests && typingTests.length > 0 ? typingTests : TYPING_TESTS;
  const recommended = allSteno[0] || STENO_TESTS[0];
  const [activeSpeed, setActiveSpeed] = useState(80);
  const [classFilterTab, setClassFilterTab] = useState('upcoming'); // 'upcoming' | 'completed'

  // Live real-time tick for countdown clocks
  const [nowTime, setNowTime] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNowTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const speedTiers = [
    { wpm: 60, label: 'State Secretariat & District Courts', level: 'Foundation', color: 'emerald' },
    { wpm: 80, label: 'SSC Stenographer Grade D Bench', level: 'Active Target', color: 'blue', isTarget: true },
    { wpm: 100, label: 'High Court Bench & SSC Grade C', level: 'Advanced', color: 'indigo' },
    { wpm: 120, label: 'Parliamentary Reporter & Senior Bench', level: 'Elite', color: 'amber' }
  ];

  // Active pass and course access resolution
  const hasActivePass = user?.subscription?.status === 'Active' || Boolean(user?.subscription?.isPaid) || user?.role === 'admin';
  const enrolledPlan = (user?.subscription?.plan || '').toLowerCase();
  const rawClasses = onlineClasses && onlineClasses.length > 0 ? onlineClasses : ONLINE_CLASSES_DATA;

  // Filter classes according to student's enrolled courses or pass
  const enrolledClasses = rawClasses.filter(cls => {
    if (user?.role === 'admin') return true;
    if (
      enrolledPlan.includes('12 month') ||
      enrolledPlan.includes('annual') ||
      enrolledPlan.includes('unlimited') ||
      enrolledPlan.includes('pro') ||
      enrolledPlan.includes('monthly test series') ||
      enrolledPlan.includes('scholar') ||
      enrolledPlan.includes('master')
    ) {
      return true;
    }
    if (user?.courseId && cls.courseId === user.courseId) return true;
    return hasActivePass;
  });

  const nowLocal = new Date(nowTime);
  const todayIso = `${nowLocal.getFullYear()}-${String(nowLocal.getMonth() + 1).padStart(2, '0')}-${String(nowLocal.getDate()).padStart(2, '0')}`;
  const todayDisplayDate = nowLocal.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const getEffectiveScheduledDate = (item) => {
    const rawDate = item?.scheduledDate;
    if (item?.status !== 'completed' && (!rawDate || rawDate < todayIso)) {
      return todayIso;
    }
    return rawDate || todayIso;
  };

  // Calculate countdown string
  const getCountdownText = (item) => {
    if (item.status === 'live' || item.isLive) return '🔴 LIVE NOW';
    if (item.status === 'completed') return 'Completed';
    if (item.status === 'cancelled') return 'Cancelled';

    try {
      const datePart = getEffectiveScheduledDate(item);
      const timePart = item.startTime || item.time || '8:30 AM';
      const cleanTime = timePart.split('(')[0].trim();
      const targetDate = new Date(`${datePart} ${cleanTime}`);
      const diffMs = targetDate.getTime() - nowTime;

      if (isNaN(diffMs)) {
        return `Scheduled: ${cleanTime}`;
      }

      if (diffMs <= 0) {
        return 'Starting shortly • Waiting for host';
      }

      const diffSecs = Math.floor(diffMs / 1000);
      const hours = Math.floor(diffSecs / 3600);
      const minutes = Math.floor((diffSecs % 3600) / 60);
      const seconds = diffSecs % 60;

      if (hours > 24) {
        const days = Math.floor(hours / 24);
        return `Starts in ${days}d ${hours % 24}h`;
      }
      if (hours > 0) {
        return `Starts in ${hours}h ${minutes}m ${seconds}s`;
      }
      return `Starts in ${minutes}m ${seconds}s`;
    } catch {
      return 'Upcoming Class';
    }
  };

  // Find upcoming class starting within 30m for subtle reminder banner
  const priorityUpcomingClass = enrolledClasses.find(c => {
    if (c.status === 'completed' || c.status === 'cancelled') return false;
    try {
      const datePart = getEffectiveScheduledDate(c);
      const timePart = (c.startTime || c.time || '8:30 AM').split('(')[0].trim();
      const target = new Date(`${datePart} ${timePart}`).getTime();
      const diff = target - nowTime;
      return diff > 0 && diff <= 30 * 60 * 1000;
    } catch {
      return false;
    }
  });

  // Split classes by tab
  const upcomingAndLiveClasses = enrolledClasses.filter(c => c.status !== 'completed');
  const completedClasses = enrolledClasses.filter(c => c.status === 'completed');

  const [recentHistory, setRecentHistory] = useState([]);

  useEffect(() => {
    if (!user?.id) {
      setRecentHistory([]);
      return;
    }
    let mounted = true;
    api.tests.getMyHistory()
      .then((res) => {
        if (mounted && Array.isArray(res?.history)) {
          setRecentHistory(res.history.slice(0, 5));
        }
      })
      .catch(() => {});
    return () => { mounted = false; };
  }, [user?.id]);

  // Real user metrics with graceful fallback for new accounts
  const realAvgSpeed = user?.stats?.avgSpeed ?? 0;
  const realAvgAccuracy = user?.stats?.avgAccuracy ?? 0;
  const realTotalTests = user?.stats?.totalTestsTaken ?? 0;
  const hasRealSubscription = Boolean(
    user?.role !== 'admin' &&
    user?.subscription?.status === 'Active' &&
    user?.subscription?.isPaid
  );

  // Filter transactions for student view (no fake mock transactions when DB is clean)
  const studentTransactions = Array.isArray(transactions) ? transactions.slice(0, 5) : [];

  return (
    <div
      className="simple-dashboard-root"
      style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '24px 28px',
        color: '#231418'
      }}
    >
      {/* =========================================================================
          EXECUTIVE GREETING HEADER
          ========================================================================= */}
      <section
        className="dashboard-welcome-header"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E8DFD3',
          borderRadius: '18px',
          padding: '22px 26px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          boxShadow: '0 6px 22px rgba(35, 20, 24, 0.035)'
        }}
      >
        <div className="welcome-text-cluster">
          <div className="welcome-badge-line" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span
              className="welcome-status-pill"
              style={{
                backgroundColor: '#FCEEEE',
                border: '1px solid #F3D1D1',
                color: '#991B1B',
                borderRadius: '9999px',
                padding: '3px 10px',
                fontSize: '10.5px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span className="status-live-dot" style={{ backgroundColor: '#991B1B' }} />
              <span>SSC & HIGH COURT 2026 BATCH</span>
            </span>
            <span
              className="welcome-target-pill"
              style={{
                backgroundColor: '#EFE7DC',
                color: '#594A4D',
                borderRadius: '9999px',
                padding: '3px 10px',
                fontSize: '10.5px',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <ShieldCheck size={12} style={{ color: '#991B1B' }} />
              <span>Roll: {user?.rollNo || 'Pending'}</span>
            </span>
          </div>

          <h1
            className="welcome-headline font-sans"
            style={{
              fontFamily: 'inherit',
              fontSize: '24px',
              fontWeight: 700,
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
              color: '#231418',
              marginTop: '8px',
              marginBottom: '4px'
            }}
          >
            Welcome back, <span className="welcome-name">{user?.name || 'Candidate'}</span>
          </h1>

          <p className="welcome-subtext" style={{ fontSize: '13px', color: '#594A4D', margin: 0 }}>
            {realTotalTests > 0 ? (
              <>Your stenographic accuracy is currently <strong style={{ color: '#991B1B' }}>{realAvgAccuracy}%</strong> across <strong>{realTotalTests}</strong> completed evaluations. </>
            ) : (
              <>Ready to begin your daily stenography &amp; typing training. </>
            )}
            You have <strong>{allSteno.length} Audio Dictations</strong> and <strong>{allTyping.length} Typing Drills</strong> ready.
          </p>
        </div>

        <div className="welcome-actions-cluster" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            className="btn-welcome-primary"
            onClick={() => onStartTest(recommended.id)}
            style={{
              backgroundColor: '#991B1B',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '9999px',
              padding: '10px 20px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Play size={15} fill="currentColor" />
            <span>Start Daily 80 WPM Test</span>
          </button>
          
          <button 
            className="btn-welcome-secondary"
            onClick={() => onNavigate('typing-studio')}
            style={{
              backgroundColor: '#FFFFFF',
              color: '#231418',
              border: '1px solid #DFD4C6',
              borderRadius: '9999px',
              padding: '10px 18px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Keyboard size={15} />
            <span>Typing Studio ({allTyping.length})</span>
          </button>
        </div>
      </section>

      {priorityUpcomingClass && (
        <section style={{
          background: '#FAF7F2',
          border: '1px solid #E8DFD3',
          borderRadius: '16px',
          padding: '1rem 1.5rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#FCEEEE', border: '1px solid #EED2D2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bell size={18} color="#991B1B" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#991B1B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  CLASS REMINDER • {getCountdownText(priorityUpcomingClass)}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#8A7B7E' }}>({priorityUpcomingClass.courseName})</span>
              </div>
              <strong style={{ display: 'block', fontSize: '0.92rem', color: '#231418' }}>
                {priorityUpcomingClass.title}
              </strong>
            </div>
          </div>

          <a 
            href={priorityUpcomingClass.meetUrl || priorityUpcomingClass.googleMeetUrl || (priorityUpcomingClass.meetCode ? `https://meet.google.com/${priorityUpcomingClass.meetCode}` : 'https://meet.google.com/new')}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: '#231418',
              color: '#FAF6F0',
              padding: '0.55rem 1.15rem',
              borderRadius: '9999px',
              fontWeight: 600,
              fontSize: '0.82rem',
              textDecoration: 'none'
            }}
          >
            <span>Open Google Meet Room</span>
            <ExternalLink size={13} />
          </a>
        </section>
      )}

      {/* =========================================================================
          EXECUTIVE 4-METRIC KPI GRID
          ========================================================================= */}
      <section
        className="dashboard-kpi-grid"
        style={{
          marginTop: '20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px'
        }}
      >
        <div className="clean-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px', padding: '18px 20px', boxShadow: '0 4px 16px rgba(35, 20, 24, 0.03)' }}>
          <div className="kpi-card-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="kpi-card-label" style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.08em', color: '#8A7B7E', textTransform: 'uppercase' }}>Shorthand Speed</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#EFE7DC', color: '#991B1B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={16} />
            </div>
          </div>
          <div className="kpi-metric-row" style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '12px' }}>
            <span className="kpi-number font-mono" style={{ fontSize: '26px', fontWeight: 700, color: '#231418', fontVariantNumeric: 'tabular-nums' }}>{realAvgSpeed}</span>
            <span className="kpi-unit" style={{ fontSize: '12px', fontWeight: 500, color: '#8A7B7E' }}>WPM</span>
          </div>
          <div className="kpi-trend-caption is-up" style={{ marginTop: '6px', fontSize: '12px', color: '#594A4D', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <TrendingUp size={12} style={{ color: '#991B1B' }} />
            <span>{realAvgSpeed >= 80 ? 'Target: 80 WPM (Exceeded)' : 'Target: 80 WPM Benchmark'}</span>
          </div>
        </div>

        <div className="clean-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px', padding: '18px 20px', boxShadow: '0 4px 16px rgba(35, 20, 24, 0.03)' }}>
          <div className="kpi-card-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="kpi-card-label" style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.08em', color: '#8A7B7E', textTransform: 'uppercase' }}>Transcription Accuracy</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#EFE7DC', color: '#991B1B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Target size={16} />
            </div>
          </div>
          <div className="kpi-metric-row" style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '12px' }}>
            <span className="kpi-number font-mono" style={{ fontSize: '26px', fontWeight: 700, color: '#231418', fontVariantNumeric: 'tabular-nums' }}>{realAvgAccuracy}%</span>
            <span className="kpi-unit" style={{ fontSize: '12px', fontWeight: 500, color: '#8A7B7E' }}>Ratio</span>
          </div>
          <div className="kpi-trend-caption is-up" style={{ marginTop: '6px', fontSize: '12px', color: '#594A4D', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <CheckCircle2 size={12} style={{ color: '#991B1B' }} />
            <span>{realAvgAccuracy >= 93 ? 'Cutoff: 93% (Passed)' : 'Cutoff: 93% SSC Standard'}</span>
          </div>
        </div>

        <div className="clean-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px', padding: '18px 20px', boxShadow: '0 4px 16px rgba(35, 20, 24, 0.03)' }}>
          <div className="kpi-card-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="kpi-card-label" style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.08em', color: '#8A7B7E', textTransform: 'uppercase' }}>Full Tests Completed</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#EFE7DC', color: '#991B1B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileCheck size={16} />
            </div>
          </div>
          <div className="kpi-metric-row" style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '12px' }}>
            <span className="kpi-number font-mono" style={{ fontSize: '26px', fontWeight: 700, color: '#231418', fontVariantNumeric: 'tabular-nums' }}>{realTotalTests}</span>
            <span className="kpi-unit" style={{ fontSize: '12px', fontWeight: 500, color: '#8A7B7E' }}>Sessions</span>
          </div>
          <div className="kpi-trend-caption is-neutral" style={{ marginTop: '6px', fontSize: '12px', color: '#594A4D' }}>
            <span>{realTotalTests > 0 ? 'Synced with evaluation log' : 'Complete your first test'}</span>
          </div>
        </div>

        <div className="clean-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px', padding: '18px 20px', boxShadow: '0 4px 16px rgba(35, 20, 24, 0.03)' }}>
          <div className="kpi-card-top" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span className="kpi-card-label" style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.08em', color: '#8A7B7E', textTransform: 'uppercase' }}>Speed Tier Benchmark</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#EFE7DC', color: '#991B1B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={16} />
            </div>
          </div>
          <div className="kpi-metric-row" style={{ display: 'flex', alignItems: 'baseline', gap: '6px', marginTop: '12px' }}>
            <span className="kpi-number font-mono" style={{ fontSize: '26px', fontWeight: 700, color: '#231418', fontVariantNumeric: 'tabular-nums' }}>{activeSpeed}</span>
            <span className="kpi-unit" style={{ fontSize: '12px', fontWeight: 500, color: '#8A7B7E' }}>WPM</span>
          </div>
          <div className="kpi-trend-caption is-up" style={{ marginTop: '6px', fontSize: '12px', color: '#594A4D' }}>
            <span>SSC Grade D & High Court</span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          WORKBENCH 2-COLUMN SECTION: Practice Hub + Speed Tiers
          ========================================================================= */}
      <section
        className="dashboard-two-col-layout"
        style={{
          marginTop: '20px',
          display: 'grid',
          gridTemplateColumns: 'repeat(12, minmax(0, 1fr))',
          gap: '20px',
          alignItems: 'stretch'
        }}
      >
        {/* Left Column: Daily Steno Practice Hub */}
        <div
          className="clean-workbench-card"
          style={{
            gridColumn: 'span 7',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E8DFD3',
            borderRadius: '18px',
            padding: '24px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 6px 22px rgba(35, 20, 24, 0.035)'
          }}
        >
          <div className="workbench-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, letterSpacing: '0.12em', color: '#991B1B', textTransform: 'uppercase' }}>TODAY'S BENCHMARK</span>
                <span className="font-mono" style={{ fontSize: '11.5px', color: '#8A7B7E' }}>{recommended.date}</span>
              </div>
              <h2
                className="workbench-title font-sans"
                style={{
                  fontFamily: 'inherit',
                  fontSize: '20px',
                  fontWeight: 700,
                  lineHeight: 1.3,
                  letterSpacing: '-0.015em',
                  color: '#231418',
                  marginTop: '8px',
                  marginBottom: '8px'
                }}
              >
                {recommended.title}
              </h2>
              <p className="workbench-description" style={{ fontSize: '13.5px', lineHeight: 1.6, color: '#594A4D', margin: 0 }}>
                Official audio dictation standard for SSC Grade D & State High Courts. Includes 5-minute audio with countdown and standard transcription editor.
              </p>
            </div>
          </div>

          <div
            className="workbench-specs-strip"
            style={{
              marginTop: '18px',
              padding: '14px 16px',
              backgroundColor: '#FAF7F2',
              border: '1px solid #EDE5DA',
              borderRadius: '12px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
              gap: '12px'
            }}
          >
            <div>
              <span style={{ display: 'block', fontSize: '10.5px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>Speed</span>
              <strong className="font-mono" style={{ display: 'block', fontSize: '13px', color: '#231418', fontWeight: 600, marginTop: '2px' }}>{recommended.speed}</strong>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '10.5px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>Words</span>
              <strong className="font-mono" style={{ display: 'block', fontSize: '13px', color: '#231418', fontWeight: 600, marginTop: '2px' }}>{recommended.words}</strong>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '10.5px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>Difficulty</span>
              <strong style={{ display: 'block', fontSize: '13px', color: '#991B1B', fontWeight: 600, marginTop: '2px' }}>{recommended.difficulty}</strong>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '10.5px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>Authority</span>
              <strong style={{ display: 'block', fontSize: '13px', color: '#231418', fontWeight: 600, marginTop: '2px' }}>{recommended.authority || recommended.source || 'SSC & High Court Bench'}</strong>
            </div>
          </div>

          <div className="workbench-cta-bar" style={{ marginTop: '22px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
            <button 
              className="btn-start-primary"
              onClick={() => onStartTest(recommended.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#231418',
                color: '#FAF6F0',
                border: 'none',
                borderRadius: '9999px',
                padding: '10px 20px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              <Play size={16} fill="currentColor" />
              <span>Launch Audio Dictation</span>
            </button>

            <button 
              className="btn-start-secondary"
              onClick={() => onNavigate('steno-vault')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#FFFFFF',
                color: '#231418',
                border: '1px solid #DFD4C6',
                borderRadius: '9999px',
                padding: '10px 18px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              <Headphones size={15} />
              <span>Browse All Dictations ({allSteno.length})</span>
            </button>
          </div>
        </div>

        {/* Right Column: Speed Category Tiers */}
        <div
          className="clean-speed-tiers-card"
          style={{
            gridColumn: 'span 5',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E8DFD3',
            borderRadius: '18px',
            padding: '24px',
            boxShadow: '0 6px 22px rgba(35, 20, 24, 0.035)'
          }}
        >
          <div className="tiers-header" style={{ marginBottom: '14px' }}>
            <h3 className="tiers-card-title" style={{ fontSize: '16px', fontWeight: 700, color: '#231418', margin: 0 }}>Practice by Speed Tier</h3>
            <span className="tiers-sublabel" style={{ fontSize: '12px', color: '#8A7B7E' }}>Select a target WPM velocity</span>
          </div>

          <div className="tiers-list-group">
            {speedTiers.map((tier) => (
              <div 
                key={tier.wpm}
                className={`tier-row-item ${tier.isTarget ? 'is-target-tier' : ''}`}
                onClick={() => {
                  setActiveSpeed(tier.wpm);
                  onNavigate('steno-vault');
                }}
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  border: '1px solid #EDE5DA',
                  backgroundColor: '#FAF7F2',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  cursor: 'pointer'
                }}
              >
                <div className="tier-wpm-box font-mono" style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: '#231418', display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span className="tier-number">{tier.wpm}</span>
                  <span className="tier-unit" style={{ fontSize: '11px', color: '#8A7B7E' }}>WPM</span>
                </div>

                <div className="tier-info-center" style={{ flex: 1 }}>
                  <span className="tier-title" style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#231418' }}>{tier.label}</span>
                  <span className="tier-sub-badge" style={{ display: 'block', fontSize: '11.5px', color: '#8A7B7E' }}>{tier.level}</span>
                </div>

                <ChevronRight size={16} style={{ color: '#8A7B7E' }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. MY LIVE CLASSES (GOOGLE MEET CLASSROOMS FOR ENROLLED COURSES)
          ========================================================================= */}
      <section className="dashboard-live-classes-section" style={{
        background: '#FFFFFF',
        border: '1px solid rgba(0, 0, 0, 0.08)',
        borderRadius: '16px',
        padding: '1.5rem',
        marginBottom: '2rem',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)'
      }}>
        {/* Section Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.25rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid rgba(0, 0, 0, 0.06)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: '#FEF2F2',
                color: '#DC2626',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Video size={18} />
              </div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: '#0F172A' }}>
                My Live Classes
              </h3>
              {enrolledClasses.some(c => c.status === 'live' || c.isLive) && (
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: '#FEE2E2',
                  border: '1px solid #FCA5A5',
                  color: '#DC2626',
                  fontSize: '0.72rem',
                  fontWeight: 800,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  textTransform: 'uppercase'
                }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#DC2626', animation: 'beaconPulse 1.2s infinite' }} />
                  Live Now
                </span>
              )}
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748B' }}>
              Interactive Google Meet classes, real-time speed dictations & expert feedback for your enrolled courses
            </p>
          </div>

          {/* Tab Filter Switches: Upcoming & Live vs Completed */}
          <div style={{
            display: 'inline-flex',
            background: '#EFE7DC',
            border: '1px solid #E0D5C7',
            borderRadius: '9999px',
            padding: '4px',
            gap: '4px'
          }}>
            <button
              type="button"
              onClick={() => setClassFilterTab('upcoming')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: 'none',
                background: classFilterTab === 'upcoming' ? '#231418' : 'transparent',
                color: classFilterTab === 'upcoming' ? '#FAF6F0' : '#594A4D',
                transition: 'all 0.15s ease'
              }}
            >
              <span>Upcoming & Live</span>
              <span style={{
                background: classFilterTab === 'upcoming' ? 'rgba(250,246,240,0.2)' : 'rgba(35,20,24,0.08)',
                padding: '1px 7px',
                borderRadius: '999px',
                fontSize: '0.72rem'
              }}>
                {upcomingAndLiveClasses.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setClassFilterTab('completed')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '9999px',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: 'none',
                background: classFilterTab === 'completed' ? '#231418' : 'transparent',
                color: classFilterTab === 'completed' ? '#FAF6F0' : '#594A4D',
                transition: 'all 0.15s ease'
              }}
            >
              <span>Completed Sessions</span>
              <span style={{
                background: classFilterTab === 'completed' ? 'rgba(250,246,240,0.2)' : 'rgba(35,20,24,0.08)',
                padding: '1px 7px',
                borderRadius: '999px',
                fontSize: '0.72rem'
              }}>
                {completedClasses.length}
              </span>
            </button>
          </div>
        </div>

        {/* Tab Content 1: Upcoming & Live Classes */}
        {classFilterTab === 'upcoming' && (
          <div>
            {upcomingAndLiveClasses.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1.5rem', background: '#F8FAFC', borderRadius: '12px' }}>
                <Radio size={36} style={{ color: '#94A3B8', margin: '0 auto 0.75rem' }} />
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '1rem', fontWeight: 700, color: '#1E293B' }}>
                  No Live Classes Scheduled Right Now
                </h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748B' }}>
                  Classes scheduled by your teacher for your enrolled course will automatically appear here with a real-time countdown.
                </p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
                gap: '1.25rem'
              }}>
                {upcomingAndLiveClasses.map((item) => {
                  const isLive = item.status === 'live' || item.isLive;
                  const isCancelled = item.status === 'cancelled';
                  const meetLink = item.meetUrl || item.googleMeetUrl || (item.meetCode ? `https://meet.google.com/${item.meetCode}` : 'https://meet.google.com/new');

                  return (
                    <div 
                      key={item.id}
                      style={{
                        background: '#FFFFFF',
                        border: isLive ? '2px solid #E11D48' : isCancelled ? '1px solid #FCA5A5' : '1px solid rgba(0, 0, 0, 0.08)',
                        borderRadius: '12px',
                        padding: '1.25rem',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        boxShadow: isLive ? '0 6px 20px rgba(225, 29, 72, 0.12)' : '0 2px 4px rgba(0, 0, 0, 0.02)',
                        transition: 'all 0.2s ease',
                        position: 'relative'
                      }}
                    >
                      {/* Top Header Tag Row */}
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{
                            background: '#F1F5F9',
                            color: '#475569',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '3px 8px',
                            borderRadius: '6px',
                            maxWidth: '220px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}>
                            {item.courseName || 'SSC Stenographer Course'}
                          </span>

                          {/* Status Badge */}
                          {isLive ? (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              background: '#FEE2E2',
                              color: '#DC2626',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: '999px',
                              textTransform: 'uppercase'
                            }}>
                              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#DC2626', animation: 'beaconPulse 1.2s infinite' }} />
                              Live Now
                            </span>
                          ) : isCancelled ? (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              background: '#FEE2E2',
                              color: '#991B1B',
                              fontSize: '0.72rem',
                              fontWeight: 800,
                              padding: '2px 8px',
                              borderRadius: '999px',
                              textTransform: 'uppercase'
                            }}>
                              <XCircle size={11} />
                              Cancelled
                            </span>
                          ) : (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              background: '#EFE7DC',
                              color: '#231418',
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: '999px',
                              textTransform: 'uppercase'
                            }}>
                              <Clock size={11} />
                              Upcoming
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h4 style={{
                          margin: '0 0 0.6rem',
                          fontSize: '1rem',
                          fontWeight: 700,
                          color: '#0F172A',
                          lineHeight: 1.35
                        }}>
                          {item.title}
                        </h4>

                        {/* Class Info Meta Grid */}
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '0.5rem',
                          fontSize: '0.78rem',
                          color: '#64748B',
                          background: '#F8FAFC',
                          padding: '0.65rem 0.85rem',
                          borderRadius: '8px',
                          marginBottom: '0.85rem'
                        }}>
                          <div>
                            <span style={{ display: 'block', fontSize: '0.68rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 700 }}>
                              Teacher / Faculty
                            </span>
                            <strong style={{ color: '#1E293B' }}>{item.instructor || 'Shadab Sir'}</strong>
                          </div>
                          <div>
                            <span style={{ display: 'block', fontSize: '0.68rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 700 }}>
                              Speed Benchmark
                            </span>
                            <strong style={{ color: '#1E293B' }}>{item.speed || '80 WPM'}</strong>
                          </div>
                          <div>
                            <span style={{ display: 'block', fontSize: '0.68rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 700 }}>
                              Scheduled Date
                            </span>
                            <span style={{ color: '#1E293B', fontWeight: 600 }}>{getEffectiveScheduledDate(item)}</span>
                          </div>
                          <div>
                            <span style={{ display: 'block', fontSize: '0.68rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 700 }}>
                              Time & Duration
                            </span>
                            <span style={{ color: '#1E293B', fontWeight: 600 }}>
                              {(() => {
                                const rawTime = item.startTime || item.time || '8:30 AM';
                                if (rawTime.includes('(') || rawTime.includes('m)')) return rawTime;
                                return `${rawTime} (${item.durationMins || 60}m)`;
                              })()}
                            </span>
                          </div>
                        </div>

                        {/* Live / Countdown / Cancellation Box */}
                        {isLive ? (
                          <div style={{
                            background: '#FFF1F2',
                            border: '1px solid #FFE4E6',
                            borderRadius: '8px',
                            padding: '0.6rem 0.75rem',
                            marginBottom: '0.85rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}>
                            <Radio size={14} className="text-rose-600" />
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#9F1239' }}>
                              Teacher has launched Google Meet room. Click below to join live.
                            </span>
                          </div>
                        ) : isCancelled ? (
                          <div style={{
                            background: '#FEF2F2',
                            border: '1px solid #FEE2E2',
                            borderRadius: '8px',
                            padding: '0.6rem 0.75rem',
                            marginBottom: '0.85rem',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '0.5rem'
                          }}>
                            <AlertCircle size={14} className="text-rose-600" style={{ marginTop: '2px', flexShrink: 0 }} />
                            <div>
                              <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#991B1B' }}>
                                Class Cancelled by Teacher
                              </span>
                              <span style={{ fontSize: '0.72rem', color: '#7F1D1D' }}>
                                {item.cancelledReason || 'Cancelled due to institute schedule adjustment.'}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div style={{
                            backgroundColor: '#FAF7F2',
                            border: '1px solid #E8DFD3',
                            borderRadius: '10px',
                            padding: '10px 12px',
                            marginBottom: '0.85rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                              <Clock size={14} style={{ color: '#8A7B7E' }} />
                              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#8A7B7E' }}>
                                Countdown:
                              </span>
                            </div>
                            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#594A4D', fontFamily: 'monospace' }}>
                              {getCountdownText(item)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Footer Actions */}
                      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid rgba(0, 0, 0, 0.06)' }}>
                        {isLive ? (
                          <a
                            href={meetLink}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              width: '100%',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              background: '#991B1B',
                              color: '#FFFFFF',
                              padding: '0.65rem 1rem',
                              borderRadius: '9999px',
                              fontSize: '0.85rem',
                              fontWeight: 600,
                              textDecoration: 'none',
                              boxShadow: '0 4px 12px rgba(153, 27, 27, 0.25)'
                            }}
                          >
                            <Video size={16} />
                            <span>Join Class (Google Meet)</span>
                            <ExternalLink size={13} />
                          </a>
                        ) : isCancelled ? (
                          <button
                            type="button"
                            disabled
                            style={{
                              width: '100%',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              background: '#EFE7DC',
                              color: '#8A7B7E',
                              padding: '0.65rem 1rem',
                              borderRadius: '9999px',
                              fontSize: '0.82rem',
                              fontWeight: 600,
                              border: 'none',
                              cursor: 'not-allowed'
                            }}
                          >
                            <XCircle size={14} />
                            <span>Session Cancelled</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled
                            style={{
                              width: '100%',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '6px',
                              background: '#F5EFE6',
                              color: '#8A7B7E',
                              border: '1px solid #E8DFD3',
                              padding: '0.65rem 1rem',
                              borderRadius: '9999px',
                              fontSize: '0.85rem',
                              fontWeight: 600,
                              cursor: 'not-allowed'
                            }}
                          >
                            <Clock size={15} />
                            <span>Opens at Scheduled Time</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab Content 2: Completed Sessions */}
        {classFilterTab === 'completed' && (
          <div>
            {completedClasses.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1.5rem', background: '#F8FAFC', borderRadius: '12px' }}>
                <CheckCircle2 size={36} style={{ color: '#94A3B8', margin: '0 auto 0.75rem' }} />
                <h4 style={{ margin: '0 0 0.25rem', fontSize: '1rem', fontWeight: 700, color: '#1E293B' }}>
                  No Completed Class Records Yet
                </h4>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748B' }}>
                  Completed live sessions will appear here as your historical attendance log.
                </p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
                gap: '1.25rem'
              }}>
                {completedClasses.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      background: '#F8FAFC',
                      border: '1px solid rgba(0, 0, 0, 0.08)',
                      borderRadius: '12px',
                      padding: '1.25rem',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      opacity: 0.95
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span style={{
                          background: '#E2E8F0',
                          color: '#475569',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px'
                        }}>
                          {item.courseName || 'Enrolled Course'}
                        </span>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          background: '#DCFCE7',
                          color: '#166534',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          padding: '2px 8px',
                          borderRadius: '999px',
                          textTransform: 'uppercase'
                        }}>
                          <CheckCircle2 size={11} />
                          Completed
                        </span>
                      </div>

                      <h4 style={{
                        margin: '0 0 0.6rem',
                        fontSize: '0.98rem',
                        fontWeight: 700,
                        color: '#334155',
                        lineHeight: 1.35
                      }}>
                        {item.title}
                      </h4>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '0.5rem',
                        fontSize: '0.76rem',
                        color: '#64748B',
                        background: '#FFFFFF',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '8px',
                        marginBottom: '0.85rem',
                        border: '1px solid rgba(0, 0, 0, 0.05)'
                      }}>
                        <div>
                          <span style={{ display: 'block', fontSize: '0.68rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 700 }}>
                            Teacher
                          </span>
                          <strong style={{ color: '#1E293B' }}>{item.instructor || 'Shadab Sir'}</strong>
                        </div>
                        <div>
                          <span style={{ display: 'block', fontSize: '0.68rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 700 }}>
                            Date Attended
                          </span>
                          <span style={{ color: '#1E293B', fontWeight: 600 }}>{item.scheduledDate || 'Past Class'}</span>
                        </div>
                        <div>
                          <span style={{ display: 'block', fontSize: '0.68rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 700 }}>
                            Duration
                          </span>
                          <span style={{ color: '#1E293B', fontWeight: 600 }}>{item.durationMins || 60} mins</span>
                        </div>
                        <div>
                          <span style={{ display: 'block', fontSize: '0.68rem', textTransform: 'uppercase', color: '#94A3B8', fontWeight: 700 }}>
                            Status
                          </span>
                          <span style={{ color: '#15803D', fontWeight: 700 }}>Session Finished</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ paddingTop: '0.75rem', borderTop: '1px solid rgba(0, 0, 0, 0.06)' }}>
                      <button
                        type="button"
                        disabled
                        style={{
                          width: '100%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          background: '#F1F5F9',
                          color: '#64748B',
                          padding: '0.6rem 1rem',
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          border: '1px solid #E2E8F0',
                          cursor: 'not-allowed'
                        }}
                      >
                        <CheckCircle2 size={14} className="text-emerald-600" />
                        <span>Completed • Not Joinable</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* =========================================================================
          6. MONTHLY SUBSCRIPTION & BILLING LEDGER (TRANSACTIONS)
          ========================================================================= */}
      <section className="dashboard-subscription-ledger-section">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <CreditCard size={18} color="#231418" />
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#231418' }}>
                {user?.role === 'admin' ? 'Faculty Director Subscription & Billing Ledger' : 'My Subscription & Billing Ledger'}
              </h3>
              <span style={{
                backgroundColor: '#EFE7DC',
                border: '1px solid #DFD2C3',
                color: '#231418',
                borderRadius: '9999px',
                padding: '3px 10px',
                fontSize: '0.75rem',
                fontWeight: 600
              }}>
                {user?.role === 'admin' ? 'Faculty Access' : hasRealSubscription ? 'Active Pass' : 'Free Tier'}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#594A4D' }}>
              {user?.role === 'admin' ? (
                <>Account: <strong>Director Admin Clearance</strong> • Full Academy Test &amp; Class Access</>
              ) : hasRealSubscription ? (
                <>Active Pass: <strong>{user.subscription.plan}</strong> • Status: Verified</>
              ) : (
                <>No active paid subscription pass yet. Activate a plan to unlock full test series &amp; live classes.</>
              )}
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {hasRealSubscription && user?.subscription?.nextBillingDate && (
              <div style={{ textAlign: 'right', marginRight: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#8A7B7E', display: 'block' }}>Valid Through</span>
                <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#231418', fontFamily: 'monospace' }}>
                  {user.subscription.nextBillingDate}
                </span>
              </div>
            )}
            <button 
              type="button" 
              onClick={() => onOpenCheckout ? onOpenCheckout('plan-1mo') : onNavigate('pricing')}
              className="btn btn-secondary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', borderColor: '#DFD4C6', color: '#231418', background: '#FFFFFF' }}
            >
              <CreditCard size={14} />
              <span>{hasRealSubscription ? 'Manage / Upgrade' : 'View Passes'}</span>
            </button>
          </div>
        </div>

        {/* Recent Monthly Transactions Table */}
        <div style={{ overflowX: 'auto', border: '1px solid rgba(0, 0, 0, 0.08)', borderRadius: '0.75rem', background: '#FFFFFF' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: '#FFFFFF', borderBottom: '1px solid rgba(0, 0, 0, 0.08)', color: '#57534e', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Transaction ID</th>
                <th style={{ padding: '0.75rem 1rem' }}>Subscription / Course</th>
                <th style={{ padding: '0.75rem 1rem' }}>Billing Frequency</th>
                <th style={{ padding: '0.75rem 1rem' }}>Date & Time</th>
                <th style={{ padding: '0.75rem 1rem' }}>Amount</th>
                <th style={{ padding: '0.75rem 1rem' }}>Payment Mode</th>
                <th style={{ padding: '0.75rem 1rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {studentTransactions.length === 0 ? (
                hasRealSubscription ? (
                  <tr style={{ borderBottom: '1px solid #EDE5DA' }}>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 600, color: '#231418' }}>
                      PASS-2026-ACTIVE
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: '#231418' }}>
                      {user?.subscription?.plan || 'Annual Career Master Pass'}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: '#7A675E' }}>
                      <span style={{ backgroundColor: '#EFE7DC', border: '1px solid #DFD2C3', color: '#231418', borderRadius: '9999px', padding: '2px 10px', fontSize: '0.7rem', fontWeight: 600 }}>
                        {enrolledPlan.includes('month') && !enrolledPlan.includes('12') && !enrolledPlan.includes('annual') ? 'Monthly' : 'Annual'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: '#7A675E', fontFamily: 'monospace' }}>
                      {user?.subscription?.startDate || user?.subscription?.verifiedAt || todayDisplayDate}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 700, color: '#231418' }}>
                      Included / Active
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: '#7A675E' }}>
                      Portal Pass
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ backgroundColor: '#EFE7DC', border: '1px solid #DFD2C3', color: '#231418', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <CheckCircle2 size={12} />
                        <span>Verified</span>
                      </span>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={7} style={{ padding: '1.5rem 1rem', textAlign: 'center', color: '#8A7B7E', fontSize: '0.85rem' }}>
                      No payment transactions recorded yet. Activate a test pass to view receipts here.
                    </td>
                  </tr>
                )
              ) : (
                studentTransactions.map((txn) => (
                  <tr key={txn.id} style={{ borderBottom: '1px solid #EDE5DA' }}>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 600, color: '#231418' }}>
                      {txn.id}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: '#231418' }}>
                      {txn.planName || txn.plan}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: '#7A675E' }}>
                      <span style={{ backgroundColor: '#EFE7DC', border: '1px solid #DFD2C3', color: '#231418', borderRadius: '9999px', padding: '2px 10px', fontSize: '0.7rem', fontWeight: 600 }}>
                        {txn.billingCycle || 'Pass'}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: '#7A675E', fontFamily: 'monospace' }}>
                      {txn.dateStr || txn.date}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'monospace', fontWeight: 700, color: '#231418' }}>
                      ₹{txn.amount}
                    </td>
                    <td style={{ padding: '0.75rem 1rem', color: '#7A675E' }}>
                      {txn.mode}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ backgroundColor: '#EFE7DC', color: '#231418', border: '1px solid #DFD2C3', padding: '0.2rem 0.65rem', borderRadius: 9999, fontSize: '0.75rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <CheckCircle2 size={12} />
                        <span>{txn.status || 'Verified'}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* =========================================================================
          7. RECENT SESSIONS LEDGER (COMPACT & SIMPLE)
          ========================================================================= */}
      <section className="dashboard-recent-section" style={{ marginTop: '1.5rem' }}>
        <div className="recent-section-header">
          <div>
            <h3 className="recent-section-title">Recent Practice Transcripts</h3>
            <span className="recent-section-sub">Latest evaluated stenographic audio and typing transcripts</span>
          </div>

          <button 
            className="btn-view-all-history"
            onClick={() => onNavigate('results')}
          >
            <span>View Full History</span>
            <ArrowRight size={13} />
          </button>
        </div>

        <div className="recent-sessions-list">
          {recentHistory.length === 0 ? (
            <div style={{ padding: '1.5rem', textAlign: 'center', color: '#8A7B7E', fontSize: '0.88rem', background: '#FAF7F2', borderRadius: '12px', border: '1px solid #EDE5DA' }}>
              No practice evaluations recorded yet. Launch an Audio Dictation or Typing Drill above to log your first scorecard.
            </div>
          ) : recentHistory.map((p) => {
            const statusLower = String(p.status || '').toLowerCase();
            const isDisqualified = p.statusType === 'disqualified' || statusLower.includes('disqualified') || statusLower.includes('fail');
            const normalizedStatus = isDisqualified ? 'Disqualified' : 'Qualified';

            return (
              <div key={p.id} className="recent-session-row">
                <div className="session-left">
                  <span className="session-title">{p.name}</span>
                  <div className="session-meta" style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={12} />
                      <span className="font-mono">{p.date}</span>
                    </span>
                    <span className="session-words font-mono">{p.typedWords ?? 0} / {p.totalWords ?? 0} words</span>
                  </div>
                </div>

                <div className="session-metrics">
                  <div className="session-speed font-mono">{p.speed}</div>
                  <div className="session-accuracy badge badge-emerald font-mono">{p.marks}</div>
                  <span
                    className="session-status"
                    style={{
                      whiteSpace: 'nowrap',
                      minWidth: '88px',
                      textAlign: 'center',
                      backgroundColor: isDisqualified ? '#FCEEEE' : '#EFE7DC',
                      border: isDisqualified ? '1px solid #F2D7D5' : '1px solid #DFD2C3',
                      color: isDisqualified ? '#991B1B' : '#231418',
                      borderRadius: '9999px',
                      padding: '3px 10px',
                      fontSize: '0.74rem',
                      fontWeight: 600
                    }}
                  >
                    {normalizedStatus}
                  </span>
                </div>

                <button 
                  className="btn-session-diff"
                  onClick={() => onViewResult(p.id)}
                >
                  <span>Inspect Diff</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
