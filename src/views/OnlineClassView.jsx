import React, { useState, useEffect } from 'react';
import { 
  Video, 
  Clock, 
  Users, 
  X, 
  Check, 
  Copy, 
  ExternalLink, 
  BookOpen,
  ArrowRight
} from 'lucide-react';

const ONLINE_CLASSES_DATA = [
  {
    id: 'class-live-1',
    title: 'SSC Stenographer Grade C & D — 80 WPM Live Speed Dictation & Transcription Lab',
    shift: 'Morning Core Batch',
    time: '8:30 AM – 10:30 AM',
    instructor: 'Shadab Sir',
    instructorRole: 'Head Faculty • 12 Years Experience',
    speed: '80 WPM Standard',
    attendees: 142,
    isLive: true,
    tag: 'GOOGLE MEET LIVE CALL ACTIVE',
    badgeClass: 'badge-live',
    googleMeetUrl: 'https://meet.google.com/new',
    meetUrl: 'https://meet.google.com/new',
    meetCode: 'gsc-steno-live',
    zoomMeetingId: 'gsc-steno-live',
    zoomPasscode: 'OPEN',
    zoomDirectUrl: 'https://meet.google.com/new',
    zoomAppUrl: 'https://meet.google.com/new',
    zoomWebUrl: 'https://meet.google.com/new',
    description: 'Live interactive Google Meet speed dictation: Real-time 5-minute parliamentary dictation, stroke analysis, and immediate post-call transcription evaluation.',
    todayTopic: 'Parliamentary Motion on State Infrastructure & Expenditure Audit',
    passageSnippet: "Mr. Speaker Sir, the motion was introduced in the House concerning national infrastructure expenditure and audited revenue accounts for the fiscal year 2025-2026. The state government along with the Auditor General presented a comprehensive assessment of capital allocations...",
    roomNo: 'Google Meet Room #01 (Studio Live)',
    keyOutlines: [
      { stroke: 'P-R-L-M-T', phrase: 'Parliamentary Motion', rule: 'Contraction • P on line with Ray loop' },
      { stroke: 'S // G-V', phrase: 'State Government', rule: 'Intersected Stroke • S circle crossing Gay' },
      { stroke: 'K-S-P-N-D', phrase: 'Expenditure & Revenue', rule: 'Advanced Phraseography • Halving principle' },
      { stroke: 'D-T-R // J-N', phrase: 'Auditor General', rule: 'Compound phrase • Light vowel position' }
    ]
  },
  {
    id: 'class-theory-2',
    title: 'Basic Pitman Shorthand Theory: Vowel Positions, Circles & Hook Formations',
    shift: 'Morning Early Bird',
    time: '6:00 AM – 8:00 AM',
    instructor: 'Shadab Sir',
    instructorRole: 'Faculty Director • 12 Yrs Exp',
    speed: 'Beginners (0 - 60 WPM)',
    attendees: 98,
    isLive: false,
    tag: "TODAY'S REPLAY & ARCHIVE",
    badgeClass: 'badge-replay',
    googleMeetUrl: 'https://meet.google.com/new',
    meetUrl: 'https://meet.google.com/new',
    meetCode: 'gsc-theory-am',
    zoomMeetingId: 'gsc-theory-am',
    zoomPasscode: 'OPEN',
    zoomDirectUrl: 'https://meet.google.com/new',
    zoomAppUrl: 'https://meet.google.com/new',
    zoomWebUrl: 'https://meet.google.com/new',
    description: 'Comprehensive consonant joinings, light/heavy vowels, diphthongs, and initial R and L hooks with daily outline verification over Google Meet recordings.',
    todayTopic: 'Chapter 14: Compound Consonants & Intersected Words',
    passageSnippet: "The student of shorthand must practice light and heavy strokes with careful pen pressure. Light strokes represent voiceless consonants while heavy strokes denote voiced consonants...",
    roomNo: 'Google Meet Room #02 (Theory Hall)',
    keyOutlines: [
      { stroke: 'B-R-K-S', phrase: 'Book-keeper & Secretary', rule: 'Vowel placement at 3rd place' },
      { stroke: 'M-N-S-T-R', phrase: 'Honorable Minister', rule: 'Large loop representation' },
      { stroke: 'K-M-P-N', phrase: 'Joint Stock Company', rule: 'Intersected K stroke' }
    ]
  },
  {
    id: 'class-judiciary-3',
    title: 'High Court Judicial Speed Bench: Criminal Appeals & Judgment Phrases',
    shift: 'Afternoon Judicial Series',
    time: '3:00 PM – 5:00 PM',
    instructor: 'Shadab Sir & High Court Reporter',
    instructorRole: 'Judicial Series Lead • 12 Yrs Exp',
    speed: '100 WPM Judicial',
    attendees: 115,
    isLive: false,
    tag: 'STARTS AT 3:00 PM ON GOOGLE MEET',
    badgeClass: 'badge-upcoming',
    googleMeetUrl: 'https://meet.google.com/new',
    meetUrl: 'https://meet.google.com/new',
    meetCode: 'gsc-court-pm',
    zoomMeetingId: 'gsc-court-pm',
    zoomPasscode: 'OPEN',
    zoomDirectUrl: 'https://meet.google.com/new',
    zoomAppUrl: 'https://meet.google.com/new',
    zoomWebUrl: 'https://meet.google.com/new',
    description: 'Authentic criminal appeals, civil revisions, and high-frequency legal Latin maxims calibrated strictly for High Court exams with live Google Meet courtroom simulation.',
    todayTopic: 'Patna High Court Cr. Appeal 412/2025 Bench Dictation',
    passageSnippet: "In the High Court of Judicature at Patna, Criminal Appeal Number 412 of 2025. Heard the learned counsel for the appellant as well as the learned Additional Public Prosecutor for the State...",
    roomNo: 'Google Meet Room #03 (Judicial Bench)',
    keyOutlines: [
      { stroke: 'H-G-H // K-R-T', phrase: "Hon'ble High Court", rule: 'Legal standard phrase' },
      { stroke: 'K-R-M // P-L', phrase: 'Criminal Appeal', rule: 'Joined phraseology' },
      { stroke: 'P-R-S-K-T-N', phrase: 'Learned Prosecution Counsel', rule: 'Contraction with medially halved stroke' }
    ]
  },
  {
    id: 'class-reporter-4',
    title: 'Parliament & Legislative Assembly Reporter 120+ WPM Elite Masterclass',
    shift: 'Evening Executive Bench',
    time: '5:30 PM – 7:30 PM',
    instructor: 'Senior Court Master',
    instructorRole: 'Ex-Parliament Reporter',
    speed: '120 - 140 WPM Elite',
    attendees: 64,
    isLive: false,
    tag: 'STARTS AT 5:30 PM ON GOOGLE MEET',
    badgeClass: 'badge-upcoming',
    googleMeetUrl: 'https://meet.google.com/new',
    meetUrl: 'https://meet.google.com/new',
    meetCode: 'gsc-elite-rep',
    zoomMeetingId: 'gsc-elite-rep',
    zoomPasscode: 'OPEN',
    zoomDirectUrl: 'https://meet.google.com/new',
    zoomAppUrl: 'https://meet.google.com/new',
    zoomWebUrl: 'https://meet.google.com/new',
    description: 'Rapid speech phraseography, advanced parliamentary contractions, and high-speed multi-speaker debate capture conducted in exclusive Google Meet cohort.',
    todayTopic: 'Lok Sabha Finance Bill Clause-by-Clause Rapid Dictation',
    passageSnippet: "The Finance Bill was taken up for consideration in the Lok Sabha. Several amendments moved by the Hon'ble members from both Treasury and Opposition benches were examined clause by clause...",
    roomNo: 'Google Meet Room #04 (Executive Chamber)',
    keyOutlines: [
      { stroke: 'F-N-N-S // B-L', phrase: 'Finance Bill Provision', rule: 'Halved N stroke with downward L' },
      { stroke: 'R-Z-L-U-S-H-N', phrase: 'Government Resolution', rule: 'Ray stroke through line' },
      { stroke: 'S-P-K-R // S-R', phrase: 'Mr. Speaker, Sir', rule: 'Special reporter prefix' }
    ]
  }
];

export default function OnlineClassView({ 
  onlineClasses = [],
  hasActivePass = true,
  setCurrentTab
}) {
  // Deduplicate instant sprint batches if multiple exist
  const allBatches = React.useMemo(() => {
    if (!hasActivePass) return [];
    const raw = (onlineClasses && onlineClasses.length > 0) ? onlineClasses : ONLINE_CLASSES_DATA;
    const seen = new Set();
    const result = [];
    for (const b of raw) {
      const key = b.shift === 'Special Live Sprint' ? 'Special Live Sprint' : b.id;
      if (!seen.has(key)) {
        seen.add(key);
        result.push(b);
      }
    }
    return result;
  }, [onlineClasses, hasActivePass]);

  // Real-time synchronization of Admin live broadcast announcements
  const [liveAnnouncement, setLiveAnnouncement] = useState(() => {
    return localStorage.getItem('shorthand_live_announcement') || '';
  });

  useEffect(() => {
    const handleStorage = (e) => {
      if (!e.key || e.key === 'shorthand_live_announcement') {
        setLiveAnnouncement(localStorage.getItem('shorthand_live_announcement') || '');
      }
    };
    window.addEventListener('storage', handleStorage);
    const interval = setInterval(() => {
      const stored = localStorage.getItem('shorthand_live_announcement') || '';
      setLiveAnnouncement((prev) => (prev !== stored ? stored : prev));
    }, 2000);
    return () => {
      window.removeEventListener('storage', handleStorage);
      clearInterval(interval);
    };
  }, []);

  const [copiedType, setCopiedType] = useState(null);

  const handleCopy = (text, type) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2500);
  };

  return (
    <div
      className="online-class-page-root"
      style={{
        backgroundColor: '#FBF8F3',
        color: '#231418',
        width: '100%',
        maxWidth: '1340px',
        margin: 0,
        padding: 0,
        gap: 0,
        fontFamily: 'inherit'
      }}
    >
      {/* Admin Broadcast Announcement Alert Banner */}
      {liveAnnouncement && (
        <div className="student-live-announcement-banner animate-fade-in" style={{ marginBottom: '18px' }}>
          <div className="announcement-left">
            <span className="announcement-pulse-badge">LIVE CANDIDATE NOTICE</span>
            <span className="announcement-text">{liveAnnouncement}</span>
          </div>
          <button 
            type="button" 
            className="btn-dismiss-announcement"
            onClick={() => setLiveAnnouncement('')}
            title="Dismiss notice"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* ALL DAILY GOOGLE MEET ONLINE BATCHES & LINKS */}
      <section className="online-schedule-grid-section" style={{ marginTop: 0, gap: 0 }}>
        {/* Compact 1-Row Utility Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '18px'
          }}
        >
          <span style={{ fontSize: '13px', color: '#7A675E', fontWeight: 500 }}>
            Daily Google Meet rooms &amp; verified batch codes
          </span>

          <span
            className="font-mono"
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E0D8',
              color: '#231418',
              fontSize: '12px',
              fontWeight: 600,
              padding: '5px 12px',
              borderRadius: '9999px',
              whiteSpace: 'nowrap'
            }}
          >
            {allBatches.length} Active {allBatches.length === 1 ? 'Batch' : 'Batches'}
          </span>
        </div>

        {!hasActivePass ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px dashed #E5E0D8',
              borderRadius: '14px',
              padding: '3rem 1.5rem',
              textAlign: 'center',
              color: '#7A675E'
            }}
          >
            <Video size={36} style={{ color: '#991B1B', margin: '0 auto 0.65rem' }} />
            <h3 style={{ color: '#231418', margin: '0 0 0.35rem', fontSize: '1.05rem', fontWeight: 700 }}>
              No Active Subscription Plan
            </h3>
            <p style={{ margin: '0 0 1.25rem', color: '#7A675E' }}>
              You can use your account freely, and live online classes will appear here once you activate a pass.
            </p>
            {setCurrentTab && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCurrentTab('pricing')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <span>View Subscription &amp; Passes</span>
                <ArrowRight size={14} />
              </button>
            )}
          </div>
        ) : (
        <div className="all-classes-cards-grid">
          {allBatches.map((batch) => {
            const isLocked = Boolean(batch.locked);
            const batchMeetCode = !isLocked
              ? (batch.meetCode || (batch.zoomMeetingId || '').replace(/\s+/g, '-').toLowerCase() || 'stenoplus-live')
              : '••••-••••';
            const batchDirectUrl = !isLocked
              ? (batch.meetUrl || batch.googleMeetUrl || batch.zoomDirectUrl || (batch.meetCode ? `https://meet.google.com/${batch.meetCode}` : 'https://meet.google.com/new'))
              : null;
            const shortRoomLabel = batch.roomNo?.match(/Room\s*#\d+/i)?.[0] || batch.roomNo?.split('(')[0]?.trim() || 'Room #01';
            const isCompleted = !batch.isLive && String(batch.tag || batch.status || '').toUpperCase() === 'COMPLETED';

            return (
              <div 
                key={batch.id} 
                className="all-class-card"
                style={{ cursor: 'default' }}
              >
                {/* Top Status & Speed Header */}
                <div className="card-header-line">
                  <div className="header-status-left">
                    {batch.isLive ? (
                      <span className="live-status-pill" style={{ backgroundColor: '#FCEEEE', border: '1px solid #F2D7D5', color: '#991B1B' }}>
                        <span className="live-pulsing-dot" style={{ backgroundColor: '#991B1B' }} />
                        <span>Live Now</span>
                      </span>
                    ) : (
                      <span className="upcoming-status-pill">
                        <Clock size={12} />
                        <span>{batch.tag || 'UPCOMING'}</span>
                      </span>
                    )}
                    <span className="batch-shift-name">{batch.shift}</span>
                  </div>

                  <div className="header-badge-right">
                    <span className="batch-speed-badge font-mono">{batch.speed}</span>
                  </div>
                </div>

                {/* Batch Title */}
                <h3 className="card-batch-title">{batch.title}</h3>

                {/* Session Topic (Clean Editorial Text) */}
                <p className="card-topic-excerpt" title={batch.todayTopic}>
                  <BookOpen size={13} className="topic-icon" style={{ color: '#7A675E' }} />
                  <strong style={{ color: '#231418' }}>Focus:</strong> {batch.todayTopic}
                </p>

                {/* Compact Single-Line Warm-Sand Metadata & Code Strip */}
                <div className="card-zoom-credentials-dock">
                  <div className="cred-dock-group" style={{ flexShrink: 0 }}>
                    <span className="dock-label">Code:</span>
                    <span className="dock-val font-mono">{batchMeetCode}</span>
                    <button 
                      type="button" 
                      className={`btn-copy-dock ${copiedType === `batch-id-${batch.id}` ? 'copied' : ''}`}
                      onClick={() => handleCopy(batchMeetCode, `batch-id-${batch.id}`)}
                      title="Copy Google Meet Code"
                    >
                      {copiedType === `batch-id-${batch.id}` ? <Check size={11} style={{ color: '#991B1B' }} /> : <Copy size={11} />}
                    </button>
                  </div>

                  <span className="dock-sep" style={{ color: '#C9B9A6', flexShrink: 0 }}>•</span>
                  <span style={{ color: '#7A675E', fontSize: '0.76rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {batch.time}
                  </span>
                  <span className="dock-sep" style={{ color: '#C9B9A6', flexShrink: 0 }}>•</span>
                  <span className="font-mono" style={{ color: '#7A675E', fontSize: '0.76rem', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    {shortRoomLabel}
                  </span>
                </div>

                {/* Metadata Row: Learners */}
                <div className="card-meta-row" style={{ color: '#7A675E' }}>
                  <span className="meta-item">
                    <Users size={12} className="meta-icon" style={{ color: '#7A675E' }} />
                    <span>{batch.attendees || 1} Learners Enrolled</span>
                  </span>
                </div>

                {/* Card Footer: Instructor & Actions */}
                <div className="card-action-footer">
                  <div className="faculty-profile" style={{ flex: '1 1 0%', minWidth: 0 }}>
                    <div className="faculty-avatar">
                      {batch.instructor?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'GS'}
                      {batch.isLive && <span className="online-dot" />}
                    </div>
                    <div className="faculty-meta" style={{ minWidth: 0, overflow: 'hidden' }}>
                      <span
                        className="faculty-name"
                        style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                      >
                        {batch.instructor}
                      </span>
                      <span
                        className="faculty-role"
                        style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                      >
                        {batch.instructorRole || 'Head Faculty'}
                      </span>
                    </div>
                  </div>

                  <div className="action-buttons-group" style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isCompleted ? (
                      <button
                        type="button"
                        disabled
                        style={{
                          backgroundColor: '#F5EFE6',
                          color: '#7A675E',
                          border: '1px solid #E2DCD3',
                          borderRadius: '9999px',
                          padding: '8px 16px',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          cursor: 'not-allowed',
                          whiteSpace: 'nowrap'
                        }}
                        title="This session has ended"
                      >
                        <Clock size={13} />
                        <span>Session Ended</span>
                      </button>
                    ) : isLocked ? (
                      <button
                        type="button"
                        onClick={() => onOpenCheckout && onOpenCheckout()}
                        className="btn-join-zoom-direct"
                        style={{ background: '#231418', backgroundColor: '#231418', border: '1px solid #231418', color: '#FAF6F0', borderRadius: '9999px', padding: '8px 16px', fontSize: '12.5px', boxShadow: 'none', cursor: 'pointer' }}
                        title="Activate a pass to unlock live Google Meet access"
                      >
                        <Video size={13} />
                        <span>Unlock Live Pass</span>
                      </button>
                    ) : (
                      <a 
                        href={batchDirectUrl}
                        target="_blank" 
                        rel="noreferrer"
                        className="btn-join-zoom-direct"
                        style={
                          batch.isLive
                            ? { background: '#991B1B', backgroundColor: '#991B1B', border: '1px solid #991B1B', color: '#FAF6F0', borderRadius: '9999px', padding: '8px 16px', fontSize: '12.5px', boxShadow: 'none' }
                            : { background: '#231418', backgroundColor: '#231418', border: '1px solid #231418', color: '#FAF6F0', borderRadius: '9999px', padding: '8px 16px', fontSize: '12.5px', boxShadow: 'none' }
                        }
                        title="Launch live Google Meet directly in browser or app"
                      >
                        <Video size={13} />
                        <span>{batch.isLive ? 'Join Live Class' : 'Open Meet'}</span>
                        <ExternalLink size={10} className="ext-icon" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </section>
    </div>
  );
}
