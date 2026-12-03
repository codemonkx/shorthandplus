import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Award,
  TrendingUp,
  FileCheck,
  ShieldCheck,
  Zap,
  Target,
  ChevronDown,
  Download,
  HelpCircle,
  Eye,
  SlidersHorizontal,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import EditorialSelect from '../components/EditorialSelect';
import { generateCandidateDossierPdf, generateCompletionCertificatePdf } from '../utils/pdfGenerator';
import api from '../services/api';

const classifySubmissionSection = (item) => {
  if (!item) return 'typing';
  const mode = String(item.mode || '').toLowerCase();
  const type = String(item.type || item.testType || '').toLowerCase();
  const section = String(item.section || '').toLowerCase();
  const label = String(item.category || item.title || item.testName || item.name || '');

  if (mode === 'typing' || type === 'typing' || section === 'typing' || /typing/i.test(label)) {
    return 'typing';
  }
  if (
    mode === 'dictation' ||
    type === 'dictation' ||
    section === 'steno' ||
    /dictation|steno vault|appeal|bench/i.test(label)
  ) {
    return 'steno';
  }
  return 'typing';
};

export default function ResultsHistoryPage({ onViewResult, user }) {
  const [search, setSearch] = useState('');
  const [selectedSection, setSelectedSection] = useState('typing'); // 'typing' | 'steno'
  const [sortBy, setSortBy] = useState('date-desc');
  const [showMarkingGuide, setShowMarkingGuide] = useState(false);
  const [dbHistory, setDbHistory] = useState([]);

  useEffect(() => {
    api.tests.getMyHistory()
      .then(res => {
        if (res?.history && Array.isArray(res.history)) {
          setDbHistory(res.history);
        }
      })
      .catch(() => {});
  }, []);

  const allHistory = useMemo(() => {
    const parseSafeNum = (val) => {
      if (typeof val === 'number') return Number.isFinite(val) ? val : null;
      if (typeof val === 'string') {
        const cleaned = val.replace(/[^0-9.-]/g, '');
        if (!cleaned || cleaned === '-' || cleaned === '.') return null;
        const parsed = Number(cleaned);
        return Number.isFinite(parsed) ? parsed : null;
      }
      return null;
    };

    return dbHistory.map((d) => {
      const wpmVal = Number(
        parseSafeNum(d.wpm) ??
        parseSafeNum(d.netWpm) ??
        parseSafeNum(d.grossWpm) ??
        parseSafeNum(d.speedNum) ??
        parseSafeNum(d.speednum) ??
        parseSafeNum(d.speed_wpm) ??
        parseSafeNum(d.speed) ??
        0
      ) || 0;

      const accVal = Number(
        parseSafeNum(d.accuracy) ??
        parseSafeNum(d.netAccuracy) ??
        parseSafeNum(d.accuracyScore) ??
        parseSafeNum(d.marksNum) ??
        parseSafeNum(d.marksnum) ??
        parseSafeNum(d.accuracy_pct) ??
        parseSafeNum(d.marks) ??
        0
      ) || 0;

      const statusText = String(d.status || d.qualificationStatus || 'Recorded');
      const statusLower = statusText.toLowerCase();
      const isDisqualified = statusLower.includes('disqualified') || statusLower.includes('fail') || statusLower.includes('not qualified');
      const section = classifySubmissionSection(d);

      return {
        id: d.id,
        date: d.date || 'Today',
        name: d.name || d.testTitle || 'Dictation Bench Examination',
        section,
        category: section === 'steno' ? 'Steno Vault' : 'Typing',
        authority: 'Staff Selection Commission (SSC)',
        totalWords: Number(d.totalWords ?? d.total_words ?? d.totalwords ?? 0) || 0,
        typedWords: Number(d.typedWords ?? d.typed_words ?? d.typedwords ?? 0) || 0,
        speed: `${Math.round(wpmVal)} WPM`,
        speedNum: wpmVal,
        fullMistakes: Number(d.fullMistakes ?? d.full_mistakes ?? d.fullmistakes ?? 0) || 0,
        halfMistakes: Number(d.halfMistakes ?? d.half_mistakes ?? d.halfmistakes ?? 0) || 0,
        effectiveErrors: Number(d.effectiveErrors ?? d.effective_errors ?? d.effectiveerrors ?? 0) || 0,
        marks: `${accVal.toFixed(accVal % 1 === 0 ? 0 : 1)}%`,
        marksNum: accVal,
        status: statusText,
        statusType: isDisqualified ? 'disqualified' : (d.statusType === 'disqualified' ? 'disqualified' : 'qualified')
      };
    });
  }, [dbHistory]);

  const totalAttempts = allHistory.length;
  const validVelocityItems = allHistory.filter((item) => Number.isFinite(Number(item.speedNum)));
  const meanVelocity = validVelocityItems.length > 0
    ? (validVelocityItems.reduce((acc, item) => acc + Number(item.speedNum), 0) / validVelocityItems.length).toFixed(1)
    : '0.0';
  const peakVelocity = validVelocityItems.length > 0
    ? Math.round(Math.max(...validVelocityItems.map((item) => Number(item.speedNum) || 0)))
    : 0;
  const peakAccuracy = totalAttempts > 0
    ? Math.max(...allHistory.map((item) => Number(item.marksNum) || 0)).toFixed(2)
    : '0.00';
  const typingCount = allHistory.filter((item) => classifySubmissionSection(item) === 'typing').length;
  const stenoCount = allHistory.filter((item) => classifySubmissionSection(item) === 'steno').length;

  const filteredHistory = useMemo(() => {
    const query = search.trim().toLowerCase();
    return allHistory.filter((item) => {
      const matchesSection = classifySubmissionSection(item) === selectedSection;
      const matchesSearch = !query ||
        item.name.toLowerCase().includes(query) ||
        item.date.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.authority.toLowerCase().includes(query);
      return matchesSection && matchesSearch;
    }).sort((a, b) => {
      if (sortBy === 'speed-desc') return b.speedNum - a.speedNum;
      if (sortBy === 'speed-asc') return a.speedNum - b.speedNum;
      if (sortBy === 'marks-desc') return b.marksNum - a.marksNum;
      if (sortBy === 'marks-asc') return a.marksNum - b.marksNum;
      return 0; // Default date order
    });
  }, [allHistory, search, selectedSection, sortBy]);

  return (
    <div
      className="results-history-page-container"
      style={{
        backgroundColor: '#FBF8F3',
        color: '#231418',
        minHeight: '100%',
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '24px 28px'
      }}
    >
      {/* =========================================================================
          LIGHTWEIGHT TOP UTILITY STRIP
          ========================================================================= */}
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
        <div style={{ fontSize: '13px', fontWeight: 500, color: '#7A675E' }}>
          All recorded evaluations synced with live exam engine
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            type="button"
            className={`editorial-rules-btn ${showMarkingGuide ? 'is-open' : ''}`}
            onClick={() => setShowMarkingGuide(!showMarkingGuide)}
            aria-expanded={showMarkingGuide}
          >
            <HelpCircle size={14} color="#991B1B" />
            <span style={{ color: '#231418' }}>{showMarkingGuide ? 'Hide Scoring Rules' : 'SSC & HC Scoring Rules'}</span>
            <ChevronDown
              size={14}
              style={{
                color: showMarkingGuide ? '#231418' : '#7A675E',
                transform: showMarkingGuide ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 150ms ease, color 150ms ease'
              }}
            />
          </button>

          <button 
            type="button"
            disabled={totalAttempts === 0}
            onClick={() => generateCandidateDossierPdf(user, filteredHistory[0] || allHistory[0])}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              backgroundColor: '#231418',
              border: 'none',
              color: '#FAF6F0',
              padding: '9px 20px',
              borderRadius: '9999px',
              fontSize: '12.5px',
              fontWeight: 600,
              boxShadow: 'none',
              cursor: totalAttempts === 0 ? 'not-allowed' : 'pointer',
              opacity: totalAttempts === 0 ? 0.6 : 1,
              whiteSpace: 'nowrap'
            }}
          >
            <Download size={14} />
            <span>Export Dossier (PDF)</span>
          </button>
        </div>
      </div>

      {/* =========================================================================
          COLLAPSIBLE OFFICIAL SSC & HIGH COURT MARKING GUIDE
          ========================================================================= */}
      {showMarkingGuide && (
        <div className="official-marking-guide-card">
          <div className="guide-header">
            <ShieldCheck size={18} style={{ color: '#991B1B' }} />
            <h3 className="guide-title" style={{ color: '#231418' }}>Official Government Examination Mistake Classification Standards</h3>
          </div>

          <div className="guide-rules-grid">
            <div className="guide-rule-box">
              <div className="rule-badge-wrap">
                <span className="rule-type-badge badge-full-mistake">1.0 FULL MISTAKE</span>
              </div>
              <ul className="rule-list">
                <li><strong>Omission:</strong> Every word completely omitted from the master dictation.</li>
                <li><strong>Substitution:</strong> Every incorrect word typed in place of the master word.</li>
                <li><strong>Addition:</strong> Every extra or unauthorized word not present in the master passage.</li>
              </ul>
            </div>

            <div className="guide-rule-box">
              <div className="rule-badge-wrap">
                <span className="rule-type-badge badge-half-mistake">0.5 HALF MISTAKE</span>
              </div>
              <ul className="rule-list">
                <li><strong>Spelling Errors:</strong> Typographical or phonetic transpositions in typed words.</li>
                <li><strong>Punctuation & Caps:</strong> Failure to capitalize formal nouns or start of sentences.</li>
                <li><strong>Grammar & Number:</strong> Singular word typed in plural or vice versa.</li>
              </ul>
            </div>

            <div className="guide-rule-box">
              <div className="rule-badge-wrap">
                <span className="rule-type-badge badge-qualify-cutoff">QUALIFYING CUTOFFS</span>
              </div>
              <ul className="rule-list">
                <li><strong>SSC Steno Grade 'C':</strong> Maximum 5% mistake limit (UR / General category).</li>
                <li><strong>SSC Steno Grade 'D':</strong> Maximum 7% mistake limit (UR / General category).</li>
                <li><strong>High Court Benches:</strong> 90% Net Accuracy threshold required for judicial appointment.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          4-COLUMN EXECUTIVE KPI CARDS GRID
          ========================================================================= */}
      <div
        className="results-kpi-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gap: '16px',
          marginBottom: '22px'
        }}
      >
        {/* KPI 1: TOTAL ATTEMPTED */}
        <div className="results-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #EAE4DC', borderRadius: '14px', padding: '18px 20px', boxShadow: '0 1px 2px rgba(35, 20, 24, 0.03)' }}>
          <div className="kpi-card-header">
            <span className="kpi-card-label" style={{ color: '#7A675E' }}>Total Attempted</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#F5F2ED', color: '#991B1B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FileCheck size={16} />
            </div>
          </div>
          <div className="kpi-card-value font-mono" style={{ color: '#231418' }}>{totalAttempts}</div>
          <div className="kpi-card-meta">
            <span style={{ backgroundColor: '#F5F2ED', color: '#231418', border: '1px solid #E2DCD3', borderRadius: '9999px', padding: '3px 10px', fontSize: '11px', fontWeight: 600 }}>{typingCount} Typing • {stenoCount} Steno Vault</span>
            <span className="kpi-sub-trend" style={{ color: '#7A675E', fontWeight: 500 }}>
              {totalAttempts > 0 ? 'Live Database' : 'No attempts yet'}
            </span>
          </div>
        </div>

        {/* KPI 2: MEAN VELOCITY */}
        <div className="results-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #EAE4DC', borderRadius: '14px', padding: '18px 20px', boxShadow: '0 1px 2px rgba(35, 20, 24, 0.03)' }}>
          <div className="kpi-card-header">
            <span className="kpi-card-label" style={{ color: '#7A675E' }}>Mean Velocity</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#F5F2ED', color: '#991B1B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Zap size={16} />
            </div>
          </div>
          <div className="kpi-card-value font-mono" style={{ color: '#231418' }}>
            {meanVelocity} <span className="kpi-unit" style={{ color: '#7A675E' }}>WPM</span>
          </div>
          <div className="kpi-card-meta">
            <span style={{ backgroundColor: '#F5F2ED', border: '1px solid #E2DCD3', color: '#231418', borderRadius: '9999px', padding: '3px 10px', fontSize: '11px', fontWeight: 600 }}>{Number(meanVelocity) >= 80 ? 'Within SSC Cutoff' : 'Target: 80.0 WPM'}</span>
          </div>
        </div>

        {/* KPI 3: PEAK VELOCITY */}
        <div className="results-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #EAE4DC', borderRadius: '14px', padding: '18px 20px', boxShadow: '0 1px 2px rgba(35, 20, 24, 0.03)' }}>
          <div className="kpi-card-header">
            <span className="kpi-card-label" style={{ color: '#7A675E' }}>Peak Velocity</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#F5F2ED', color: '#991B1B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="kpi-card-value font-mono" style={{ color: '#231418' }}>
            {peakVelocity} <span className="kpi-unit" style={{ color: '#7A675E' }}>WPM</span>
          </div>
          <div className="kpi-card-meta" style={{ flexWrap: 'nowrap', gap: '6px' }}>
            <span style={{ backgroundColor: '#F5F2ED', color: '#231418', border: '1px solid #E2DCD3', borderRadius: '9999px', padding: '3px 9px', fontSize: '10.5px', fontWeight: 600, whiteSpace: 'nowrap', flexShrink: 0 }}>Best Recorded Speed</span>
            <span className="kpi-sub-trend" style={{ color: '#7A675E', fontWeight: 500, fontSize: '11px', whiteSpace: 'nowrap' }}>
              {peakVelocity >= 80 ? '80 WPM Benchmark' : 'Top Session Output'}
            </span>
          </div>
        </div>

        {/* KPI 4: PEAK ACCURACY */}
        <div className="results-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #EAE4DC', borderRadius: '14px', padding: '18px 20px', boxShadow: '0 1px 2px rgba(35, 20, 24, 0.03)' }}>
          <div className="kpi-card-header">
            <span className="kpi-card-label" style={{ color: '#7A675E' }}>Peak Accuracy</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#F5F2ED', color: '#991B1B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Target size={16} />
            </div>
          </div>
          <div className="kpi-card-value font-mono" style={{ color: '#231418' }}>{peakAccuracy}%</div>
          <div className="kpi-card-meta">
            <span style={{ backgroundColor: '#F5F2ED', border: '1px solid #E2DCD3', color: '#231418', borderRadius: '9999px', padding: '3px 10px', fontSize: '11px', fontWeight: 600 }}>{Number(peakAccuracy) >= 90 ? 'Patna HC Level' : 'Min Cutoff: 90.0%'}</span>
            <span className="kpi-sub-trend" style={{ color: '#7A675E', fontWeight: 500 }}>
              Target: 90.0%+
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          EXAM SUBMISSION LOGS PANEL (COMPACT 5-COLUMN CRISP WHITE LEDGER)
          ========================================================================= */}
      <div
        className="results-table-panel"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #EAE4DC',
          borderRadius: '16px',
          boxShadow: '0 1px 2px rgba(35, 20, 24, 0.03)',
          overflow: 'hidden',
          padding: 0
        }}
      >
        {/* Top Toolbar */}
        <div
          className="table-header-control-row"
          style={{
            padding: '20px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px'
          }}
        >
          <div className="table-title-cluster" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h3 className="table-title" style={{ color: '#231418', margin: 0 }}>Forensic Exam Submission Logs</h3>
            <span style={{
              backgroundColor: '#F5F2ED',
              color: '#231418',
              border: '1px solid #E2DCD3',
              borderRadius: '9999px',
              padding: '3px 11px',
              fontSize: '11.5px',
              fontWeight: 600
            }}>
              {filteredHistory.length} Record{filteredHistory.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="table-tools-cluster" style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {/* Search Box */}
            <div
              className="table-search-input-box"
              style={{
                width: '280px',
                minWidth: '280px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #E5E0D8',
                borderRadius: '9999px',
                color: '#231418'
              }}
            >
              <Search size={15} className="search-icon-decor" style={{ color: '#7A675E' }} />
              <input
                type="text"
                placeholder="Search by test name or date..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  backgroundColor: 'transparent',
                  border: 'none',
                  color: '#231418',
                  paddingRight: search ? '32px' : '14px'
                }}
              />
              {search && (
                <button className="clear-btn" onClick={() => setSearch('')} style={{ color: '#7A675E' }}>×</button>
              )}
            </div>

            {/* Sort Control */}
            <EditorialSelect
              value={sortBy}
              onChange={(val) => setSortBy(val)}
              prefixIcon={<SlidersHorizontal size={13} style={{ color: '#7A675E' }} />}
              options={[
                { value: 'date-desc', label: 'Newest First' },
                { value: 'speed-desc', label: 'Highest Speed' },
                { value: 'speed-asc', label: 'Lowest Speed' },
                { value: 'marks-desc', label: 'Highest Accuracy' },
                { value: 'marks-asc', label: 'Lowest Accuracy' }
              ]}
            />
          </div>
        </div>

        {/* Section Tabs Bar: Typing & Steno Vault */}
        <div
          className="table-filter-pills-row"
          style={{
            backgroundColor: '#FAF8F5',
            borderTop: '1px solid #EFEAE2',
            borderBottom: '1px solid #EFEAE2',
            padding: '10px 24px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap'
          }}
        >
          <div className="pills-scroll-wrap" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`table-filter-pill ${selectedSection === 'typing' ? 'active' : ''}`}
              onClick={() => setSelectedSection('typing')}
              style={{
                fontSize: '12.5px',
                padding: '7px 18px',
                borderRadius: '9999px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: selectedSection === 'typing' ? '#231418' : '#F5F2ED',
                color: selectedSection === 'typing' ? '#FAF6F0' : '#7A675E',
                border: selectedSection === 'typing' ? '1px solid #231418' : '1px solid #E2DCD3'
              }}
            >
              Typing ({typingCount})
            </button>

            <button
              type="button"
              className={`table-filter-pill ${selectedSection === 'steno' ? 'active' : ''}`}
              onClick={() => setSelectedSection('steno')}
              style={{
                fontSize: '12.5px',
                padding: '7px 18px',
                borderRadius: '9999px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: selectedSection === 'steno' ? '#231418' : '#F5F2ED',
                color: selectedSection === 'steno' ? '#FAF6F0' : '#7A675E',
                border: selectedSection === 'steno' ? '1px solid #231418' : '1px solid #E2DCD3'
              }}
            >
              Steno Vault ({stenoCount})
            </button>
          </div>

          {search.trim() !== '' && (
            <button 
              type="button"
              className="reset-table-filters-btn"
              onClick={() => setSearch('')}
              style={{ marginLeft: 'auto', color: '#991B1B', fontSize: '12px', fontWeight: 700 }}
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Consolidated 5-Column Compact Table Grid */}
        {filteredHistory.length === 0 ? (
          <div className="results-empty-search-state" style={{ padding: '2.75rem 1.5rem', textAlign: 'center', color: '#7A675E', backgroundColor: '#FFFFFF', border: 'none' }}>
            <AlertCircle size={36} style={{ color: '#991B1B', margin: '0 auto 0.65rem' }} />
            <h4 style={{ margin: '0 0 0.35rem', fontSize: '1rem', fontWeight: 700, color: '#231418' }}>
              {allHistory.length === 0 ? 'No examination logs recorded yet' : search.trim() ? 'No examination logs match your search' : `No ${selectedSection === 'typing' ? 'Typing' : 'Steno Vault'} logs recorded yet`}
            </h4>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#7A675E' }}>
              {allHistory.length === 0
                ? 'Complete a Typing Studio or Audio Dictation drill to view your forensic scorecard here.'
                : search.trim()
                  ? 'Try clearing your search query or switching between Typing and Steno Vault.'
                  : `Switch tabs above or complete a ${selectedSection === 'typing' ? 'Typing Studio' : 'Steno Vault'} drill to see records here.`}
            </p>
            {search.trim() !== '' && (
              <button 
                type="button"
                className="btn btn-secondary btn-sm mt-3"
                onClick={() => setSearch('')}
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div style={{ overflowX: 'auto', width: '100%' }}>
            <div style={{ minWidth: '880px' }}>
              {/* Column Headers */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(270px, 2.2fr) minmax(135px, 1fr) minmax(145px, 1fr) minmax(150px, 1.1fr) auto',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '10px 24px',
                  backgroundColor: '#FAF8F5',
                  borderBottom: '1px solid #EFEAE2',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#7A675E'
                }}
              >
                <span>Examination &amp; Date</span>
                <span>Speed &amp; Words</span>
                <span>Mistakes Analysis</span>
                <span>Net Accuracy &amp; Merit</span>
                <span style={{ textAlign: 'right', minWidth: '190px' }}>Actions</span>
              </div>

              {/* Compact 2-Line Rows */}
              <div>
                {filteredHistory.map((row, idx) => {
                  const percentTyped = row.totalWords ? Math.round((row.typedWords / row.totalWords) * 100) : 0;
                  const isDisqualified = row.statusType === 'disqualified';
                  const isLast = idx === filteredHistory.length - 1;

                  return (
                    <div
                      key={row.id}
                      className="forensic-log-row"
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(270px, 2.2fr) minmax(135px, 1fr) minmax(145px, 1fr) minmax(150px, 1.1fr) auto',
                        alignItems: 'center',
                        gap: '16px',
                        padding: '14px 24px',
                        borderBottom: isLast ? 'none' : '1px solid #EFEAE2'
                      }}
                    >
                      {/* Column 1: Examination & Date */}
                      <div style={{ minWidth: 0 }}>
                        <div style={{
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#231418',
                          lineHeight: 1.35,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          marginBottom: '4px'
                        }}>
                          {row.name}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: '#7A675E',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          <span className="font-mono">{row.date}</span> • {row.category}
                        </div>
                      </div>

                      {/* Column 2: Speed & Words */}
                      <div style={{ minWidth: 0 }}>
                        <div className="font-mono" style={{ fontSize: '14px', fontWeight: 700, color: '#231418', lineHeight: 1.35, marginBottom: '3px', whiteSpace: 'nowrap' }}>
                          {row.speed}
                        </div>
                        <div className="font-mono" style={{ fontSize: '12px', color: '#7A675E', whiteSpace: 'nowrap' }}>
                          {row.typedWords} / {row.totalWords} words ({percentTyped}%)
                        </div>
                      </div>

                      {/* Column 3: Mistakes Analysis */}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ marginBottom: '4px' }}>
                          <span
                            className="font-mono"
                            style={{
                              display: 'inline-block',
                              backgroundColor: '#FCEEEE',
                              color: '#991B1B',
                              border: '1px solid #F2D7D5',
                              borderRadius: '9999px',
                              padding: '2px 10px',
                              fontSize: '11.5px',
                              fontWeight: 600,
                              lineHeight: 1.4
                            }}
                          >
                            {row.effectiveErrors} errors
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#7A675E', whiteSpace: 'nowrap' }}>
                          {row.fullMistakes} Full • {row.halfMistakes} Half
                        </div>
                      </div>

                      {/* Column 4: Net Accuracy & Merit */}
                      <div style={{ minWidth: 0 }}>
                        <div className="font-mono" style={{
                          fontSize: '14px',
                          fontWeight: 700,
                          color: isDisqualified ? '#991B1B' : '#231418',
                          lineHeight: 1.35,
                          marginBottom: '3px',
                          whiteSpace: 'nowrap'
                        }}>
                          {row.marks}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          fontWeight: 600,
                          color: isDisqualified ? '#991B1B' : '#231418',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {row.status}
                        </div>
                      </div>

                      {/* Column 5: Actions */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          onClick={() => onViewResult(row.id)}
                          title="Inspect forensic word-by-word diff transcript"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            backgroundColor: '#231418',
                            color: '#FAF6F0',
                            border: '1px solid #231418',
                            borderRadius: '9999px',
                            padding: '6px 14px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          <Eye size={13} />
                          <span>Inspect</span>
                        </button>

                        <button
                          type="button"
                          className="btn-editorial-outline-sm"
                          onClick={() => generateCandidateDossierPdf(user, row)}
                          title="Download Certified Candidate PDF Dossier"
                        >
                          <Download size={13} />
                          <span>Scorecard</span>
                        </button>

                        {!isDisqualified && (
                          <button
                            type="button"
                            className="btn-editorial-outline-sm"
                            onClick={() => generateCompletionCertificatePdf(user, row)}
                            title="Download Verified Merit Certificate PDF"
                          >
                            <Award size={13} />
                            <span>Certificate</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
