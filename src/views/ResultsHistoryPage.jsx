import React, { useState, useMemo, useEffect } from 'react';
import { 
  BarChart3, 
  Search, 
  Award, 
  TrendingUp, 
  FileCheck, 
  CheckCircle2, 
  ArrowRight,
  Filter,
  ShieldCheck,
  Zap,
  Target,
  FileText,
  Clock,
  Calendar,
  ChevronDown,
  ChevronUp,
  Download,
  HelpCircle,
  Eye,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  AlertCircle,
  LayoutGrid,
  List
} from 'lucide-react';
import CustomSelect from '../components/CustomSelect';
import { generateCandidateDossierPdf, generateCompletionCertificatePdf } from '../utils/pdfGenerator';
import api from '../services/api';

export default function ResultsHistoryPage({ onViewResult, user }) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [sortBy, setSortBy] = useState('date-desc');
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'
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

  const categories = ['All', 'SSC Steno Grade D', 'Patna High Court', 'High Court Bench', 'Parliament Reporter', 'Typing Studio'];

  const allHistory = useMemo(() => {
    const formattedDb = dbHistory.map(d => ({
      id: d.id,
      date: d.date || 'Today',
      name: d.name || 'Dictation Bench Examination',
      category: d.type === 'typing' ? 'Typing Studio' : 'SSC Steno Grade D',
      authority: 'Staff Selection Commission (SSC)',
      totalWords: Number(d.totalWords ?? d.total_words ?? 0),
      typedWords: Number(d.typedWords ?? d.typed_words ?? 0),
      speed: d.speed || `${Number(d.speedNum ?? d.wpm ?? d.speed_wpm ?? 0)} WPM`,
      speedNum: Number(d.speedNum ?? d.wpm ?? d.speed_wpm ?? 0),
      fullMistakes: Number(d.fullMistakes ?? d.full_mistakes ?? 0),
      halfMistakes: Number(d.halfMistakes ?? d.half_mistakes ?? 0),
      effectiveErrors: Number(d.effectiveErrors ?? d.effective_errors ?? 0),
      marks: d.marks || `${Number(d.marksNum ?? d.accuracy ?? d.accuracy_pct ?? 0)}%`,
      marksNum: Number(d.marksNum ?? d.accuracy ?? d.accuracy_pct ?? 0),
      status: d.status || 'Recorded',
      statusType: d.statusType || 'qualified'
    }));

    return formattedDb;
  }, [dbHistory]);

  const totalAttempts = allHistory.length;
  const meanVelocity = totalAttempts > 0
    ? (allHistory.reduce((acc, item) => acc + (Number(item.speedNum) || 0), 0) / totalAttempts).toFixed(1)
    : '0.0';
  const peakAccuracy = totalAttempts > 0
    ? Math.max(...allHistory.map((item) => Number(item.marksNum) || 0)).toFixed(2)
    : '0.00';
  const stenoCount = allHistory.filter((item) => item.category !== 'Typing Studio').length;
  const typingCount = allHistory.filter((item) => item.category === 'Typing Studio').length;

  const filteredHistory = useMemo(() => {
    return allHistory.filter((item) => {
      const matchesSearch = 
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        item.authority.toLowerCase().includes(search.toLowerCase());
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || (selectedStatus === 'Qualified' && item.statusType === 'qualified');
      return matchesSearch && matchesCat && matchesStatus;
    }).sort((a, b) => {
      if (sortBy === 'speed-desc') return b.speedNum - a.speedNum;
      if (sortBy === 'speed-asc') return a.speedNum - b.speedNum;
      if (sortBy === 'marks-desc') return b.marksNum - a.marksNum;
      if (sortBy === 'marks-asc') return a.marksNum - b.marksNum;
      return 0; // Default date order
    });
  }, [allHistory, search, selectedCategory, selectedStatus, sortBy]);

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
          COMPACT EXECUTIVE SCORECARD HEADER BAR
          ========================================================================= */}
      <div 
        style={{
          background: '#FFFFFF',
          backgroundImage: 'none',
          color: '#231418',
          border: '1px solid #E8DFD3',
          borderRadius: '18px',
          padding: '22px 26px',
          marginBottom: '18px',
          boxShadow: '0 6px 22px rgba(35, 20, 24, 0.035)',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px'
        }}
      >
        <div style={{ flex: '1 1 420px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#FCEEEE', border: '1px solid #EED2D2', color: '#991B1B', padding: '2px 10px', borderRadius: '9999px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              <span style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: '#991B1B' }} />
              <span>SSC &amp; High Court Diff Protocol</span>
            </span>
            <span style={{ fontSize: '12px', fontWeight: 500, color: '#8A7B7E' }}>
              {totalAttempts > 0 ? `${totalAttempts} Completed · Peak ${peakAccuracy}%` : 'Ready for First Evaluation'}
            </span>
          </div>
          <h1 style={{ fontFamily: 'inherit', fontSize: '20px', fontWeight: 700, color: '#231418', margin: '0 0 4px', letterSpacing: '-0.015em', lineHeight: 1.25 }}>
            Candidate Scorecards &amp; Velocity History
          </h1>
          <p style={{ fontSize: '13px', color: '#594A4D', margin: 0, lineHeight: 1.5 }}>
            Review forensic transcripts, full vs. half mistake breakdowns, and velocity progression across exam batches.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button 
            type="button"
            onClick={() => setShowMarkingGuide(!showMarkingGuide)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #DFD4C6',
              color: '#231418',
              padding: '9px 18px',
              borderRadius: '9999px',
              fontSize: '12.5px',
              fontWeight: 600,
              boxShadow: 'none',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            <HelpCircle size={14} color="#991B1B" />
            <span style={{ color: '#231418' }}>{showMarkingGuide ? 'Hide Scoring Rules' : 'SSC & HC Scoring Rules'}</span>
            {showMarkingGuide ? <ChevronUp size={13} color="#231418" /> : <ChevronDown size={13} color="#231418" />}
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
            <ShieldCheck size={18} className="text-amber-600" />
            <h3 className="guide-title">Official Government Examination Mistake Classification Standards</h3>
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
      <div className="results-kpi-grid">
        {/* KPI 1 */}
        <div className="results-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px' }}>
          <div className="kpi-card-header">
            <span className="kpi-card-label">Total Attempted Tests</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#EFE7DC', color: '#991B1B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <FileCheck size={16} />
            </div>
          </div>
          <div className="kpi-card-value font-mono">{totalAttempts}</div>
          <div className="kpi-card-meta">
            <span style={{ backgroundColor: '#EFE7DC', color: '#594A4D', border: 'none', borderRadius: '9999px', padding: '3px 10px', fontSize: '11px', fontWeight: 600 }}>{stenoCount} Steno • {typingCount} Typing</span>
            <span className="kpi-sub-trend" style={{ color: '#8A7B7E', fontWeight: 500 }}>
              <TrendingUp size={12} className="inline mr-1" />
              {totalAttempts > 0 ? 'Live Database' : 'No attempts yet'}
            </span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="results-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px' }}>
          <div className="kpi-card-header">
            <span className="kpi-card-label">Mean Stenographic Velocity</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#EFE7DC', color: '#991B1B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Zap size={16} />
            </div>
          </div>
          <div className="kpi-card-value font-mono">
            {meanVelocity} <span className="kpi-unit">WPM</span>
          </div>
          <div className="kpi-card-meta">
            <span style={{ backgroundColor: '#FAF7F2', border: '1px solid #EDE5DA', color: '#594A4D', borderRadius: '9999px', padding: '3px 10px', fontSize: '11px', fontWeight: 600 }}>{Number(meanVelocity) >= 80 ? 'Within SSC Cutoff' : 'Target: 80.0 WPM'}</span>
            <span className="kpi-sub-trend" style={{ color: '#8A7B7E', fontWeight: 500 }}>
              Benchmark: 80.0 WPM
            </span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="results-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px' }}>
          <div className="kpi-card-header">
            <span className="kpi-card-label">Peak Accuracy Score</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#EFE7DC', color: '#991B1B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Target size={16} />
            </div>
          </div>
          <div className="kpi-card-value font-mono">{peakAccuracy}%</div>
          <div className="kpi-card-meta">
            <span style={{ backgroundColor: '#FAF7F2', border: '1px solid #EDE5DA', color: '#594A4D', borderRadius: '9999px', padding: '3px 10px', fontSize: '11px', fontWeight: 600 }}>{Number(peakAccuracy) >= 90 ? 'Patna HC Level' : 'Min Cutoff: 90.0%'}</span>
            <span className="kpi-sub-trend" style={{ color: '#8A7B7E', fontWeight: 500 }}>
              Target: 90.0%+
            </span>
          </div>
        </div>

        {/* KPI 4 */}
        <div className="results-kpi-card" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '16px' }}>
          <div className="kpi-card-header">
            <span className="kpi-card-label">Candidate Roll Number</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '10px', backgroundColor: '#EFE7DC', color: '#991B1B', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Award size={16} />
            </div>
          </div>
          <div className="kpi-card-value font-mono" style={{ fontSize: '1.25rem' }}>{user?.rollNo || 'SP-2026'}</div>
          <div className="kpi-card-meta">
            <span style={{ backgroundColor: '#EFE7DC', color: '#594A4D', border: 'none', borderRadius: '9999px', padding: '3px 10px', fontSize: '11px', fontWeight: 600 }}>{user?.subscription?.plan || 'Candidate'}</span>
            <span className="kpi-sub-trend" style={{ color: '#8A7B7E', fontWeight: 500 }}>
              Batch: SP-2026
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          RECENT EXAMS VELOCITY SPARKSTRIP
          ========================================================================= */}
      {allHistory.length > 0 && (
        <div className="recent-velocity-strip-card">
          <div className="strip-header">
            <div className="strip-header-left">
              <Sparkles size={16} className="text-amber-600" />
              <h4 className="strip-title">Recent Submissions Velocity & Accuracy</h4>
            </div>
            <span className="strip-tag">Latest Active Evaluation Cycle</span>
          </div>

          <div className="strip-tiles-grid">
            {allHistory.slice(0, 6).map((item) => (
              <div key={item.id} className="velocity-tile" onClick={() => onViewResult(item.id)}>
                <div className="tile-top-row">
                  <span className="tile-date font-mono">{item.date}</span>
                  <span className="tile-speed font-mono">{item.speed}</span>
                </div>
                <div className="tile-title-truncate">{item.name}</div>
                <div className="tile-bottom-row">
                  <span className="tile-accuracy-badge font-mono">{item.marks}</span>
                  <span className="tile-errors font-mono">{item.effectiveErrors} err</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          EXAM SUBMISSION LOGS PANEL (STREAMLINED 5-COLUMN TABLE & CARD MODE)
          ========================================================================= */}
      <div className="results-table-panel" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E8DFD3', borderRadius: '18px' }}>
        <div className="table-header-control-row">
          <div className="table-title-cluster">
            <h3 className="table-title">Forensic Exam Submission Logs</h3>
            <span style={{ backgroundColor: '#EFE7DC', color: '#594A4D', border: 'none', borderRadius: '9999px', padding: '3px 11px', fontSize: '11.5px', fontWeight: 600 }}>{filteredHistory.length} Record{filteredHistory.length !== 1 ? 's' : ''}</span>
          </div>

          <div className="table-tools-cluster">
            {/* Search Box */}
            <div
              className="table-search-input-box"
              style={{
                minWidth: '300px',
                backgroundColor: '#FAF7F2',
                border: '1px solid #E5DBD0',
                borderRadius: '9999px',
                color: '#231418'
              }}
            >
              <Search size={15} className="search-icon-decor" />
              <input
                type="text"
                placeholder="Search by test name, authority, or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {search && (
                <button className="clear-btn" onClick={() => setSearch('')}>×</button>
              )}
            </div>

            {/* Sort Control */}
            <div className="table-sort-wrap">
              <CustomSelect
                className="filter-custom-select table-custom-select"
                value={sortBy}
                onChange={(val) => setSortBy(val)}
                prefixIcon={<SlidersHorizontal size={13} className="text-muted" />}
                options={[
                  { value: 'date-desc', label: 'Newest First' },
                  { value: 'speed-desc', label: 'Highest Speed' },
                  { value: 'speed-asc', label: 'Lowest Speed' },
                  { value: 'marks-desc', label: 'Highest Accuracy' },
                  { value: 'marks-asc', label: 'Lowest Accuracy' }
                ]}
              />
            </div>

            {/* View Mode Toggle */}
            <div className="results-view-mode-toggle">
              <button 
                className={`view-mode-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Table Ledger View"
              >
                <List size={16} />
              </button>
              <button 
                className={`view-mode-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
                title="Dossier Cards Grid View"
              >
                <LayoutGrid size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Pills Row */}
        <div className="table-filter-pills-row">
          <span className="filter-pill-label">Category:</span>
          <div className="pills-scroll-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`table-filter-pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {(selectedCategory !== 'All' || search || sortBy !== 'date-desc') && (
            <button 
              className="reset-table-filters-btn"
              onClick={() => {
                setSelectedCategory('All');
                setSearch('');
                setSortBy('date-desc');
              }}
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* VIEW 1: CONSOLIDATED 5-COLUMN HIGH-DENSITY STREAMLINED TABLE */}
        {filteredHistory.length === 0 ? (
          <div className="results-empty-search-state" style={{ padding: '2.75rem 1.5rem', textAlign: 'center', color: '#594A4D' }}>
            <AlertCircle size={36} style={{ color: '#991B1B', margin: '0 auto 0.65rem' }} />
            <h4 style={{ margin: '0 0 0.35rem', fontSize: '1rem', fontWeight: 700, color: '#231418' }}>
              {allHistory.length === 0 ? 'No examination logs recorded yet' : 'No examination logs match your filter'}
            </h4>
            <p style={{ margin: 0, fontSize: '0.86rem', color: '#6E5D61' }}>
              {allHistory.length === 0
                ? 'Complete an Audio Dictation or Typing Studio drill to view your forensic scorecard here.'
                : 'Try clearing your search query or selecting "All" categories.'}
            </p>
            {(selectedCategory !== 'All' || search || sortBy !== 'date-desc') && (
              <button 
                className="btn btn-secondary btn-sm mt-3"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearch('');
                  setSortBy('date-desc');
                }}
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : viewMode === 'table' ? (
          <div className="table-responsive-wrapper">
            <table className="results-streamlined-table">
              <thead>
                <tr>
                  <th style={{ width: '42%' }}>Examination Dossier & Authority</th>
                  <th style={{ width: '18%' }}>Speed & Words</th>
                  <th style={{ width: '16%' }}>Mistakes Analysis</th>
                  <th style={{ width: '14%' }}>Net Accuracy & Merit</th>
                  <th style={{ width: '10%' }} className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((row, idx) => {
                  const percentTyped = row.totalWords ? Math.round((row.typedWords / row.totalWords) * 100) : 0;

                  return (
                    <tr key={row.id} className="streamlined-row-hover">
                      {/* Column 1: Examination Dossier */}
                      <td>
                        <div className="dossier-cell-primary">
                          <span className="dossier-idx-badge font-mono">#{idx + 1}</span>
                          <span className="dossier-exam-title">{row.name}</span>
                        </div>
                        <div className="dossier-cell-meta">
                          <span className="dossier-category-pill">{row.category}</span>
                          <span className="dossier-meta-bullet">•</span>
                          <span className="dossier-date-text font-mono">
                            <Calendar size={11} className="inline mr-1 text-slate-400" />
                            {row.date}
                          </span>
                          <span className="dossier-meta-bullet">•</span>
                          <span className="dossier-authority-text">
                            <ShieldCheck size={11} className="inline mr-1 text-stone-600" />
                            {row.authority}
                          </span>
                        </div>
                      </td>

                      {/* Column 2: Speed & Words */}
                      <td>
                        <div className="metric-cell-speed">
                          <span className="metric-speed-number font-mono">{row.speed}</span>
                        </div>
                        <div className="metric-cell-words">
                          <span className="metric-words-text font-mono">
                            {row.typedWords} / {row.totalWords} words
                          </span>
                          <span className="metric-percent-sub font-mono">({percentTyped}%)</span>
                        </div>
                      </td>

                      {/* Column 3: Forensic Mistakes Analysis */}
                      <td>
                        <div className="metric-error-pill-row">
                          <span className="mistake-pill font-mono">{row.effectiveErrors} errors</span>
                        </div>
                        <div className="metric-sub-mistakes text-slate-500">
                          {row.fullMistakes} Full • {row.halfMistakes} Half
                        </div>
                      </td>

                      {/* Column 4: Net Accuracy & Merit Status */}
                      <td>
                        <div>
                          <span className="badge badge-emerald font-mono font-bold">{row.marks}</span>
                        </div>
                        <div className="metric-status-sub text-slate-600 font-medium">
                          {row.status}
                        </div>
                      </td>

                      {/* Column 5: Action */}
                      <td className="text-right">
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                          <button 
                            className="btn-inspect-diff-action"
                            onClick={() => onViewResult(row.id)}
                            title="Inspect forensic word-by-word diff transcript"
                          >
                            <Eye size={13} />
                            <span>Inspect</span>
                            <ArrowRight size={12} className="arrow-icon" />
                          </button>
                          <button 
                            className="btn-inspect-diff-action"
                            onClick={() => generateCandidateDossierPdf(user, row)}
                            title="Download Certified Candidate PDF Dossier"
                            style={{ background: '#FFFFFF', borderColor: '#DFD4C6', color: '#231418' }}
                          >
                            <Download size={13} />
                            <span>Scorecard</span>
                          </button>
                          <button 
                            className="btn-inspect-diff-action"
                            onClick={() => generateCompletionCertificatePdf(user, row)}
                            title="Download Verified Merit Certificate PDF"
                            style={{ background: '#FAF7F2', borderColor: '#DFD4C6', color: '#991B1B' }}
                          >
                            <Award size={13} />
                            <span>Certificate</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* VIEW 2: EXECUTIVE DOSSIER CARDS GRID VIEW */
          <div className="results-cards-grid">
            {filteredHistory.map((row) => {
              return (
                <div key={row.id} className="results-dossier-card">
                  <div className="card-top-strip">
                    <span className="badge badge-navy text-xs">{row.category}</span>
                    <span className="card-date-badge font-mono text-xs text-slate-500">
                      <Calendar size={11} className="inline mr-1" />
                      {row.date}
                    </span>
                  </div>

                  <h4 className="card-exam-title">{row.name}</h4>
                  
                  <div className="card-authority-text text-xs text-slate-500">
                    <ShieldCheck size={12} className="inline mr-1 text-stone-600" />
                    {row.authority}
                  </div>

                  {/* 3-Tile Spec Strip */}
                  <div className="card-spec-grid">
                    <div className="card-spec-tile">
                      <span className="card-spec-label">Speed</span>
                      <span className="card-spec-val font-mono text-stone-900 font-bold">{row.speed}</span>
                    </div>
                    <div className="card-spec-tile">
                      <span className="card-spec-label">Words</span>
                      <span className="card-spec-val font-mono">{row.typedWords}/{row.totalWords}</span>
                    </div>
                    <div className="card-spec-tile">
                      <span className="card-spec-label">Errors</span>
                      <span className="card-spec-val font-mono text-rose-600">{row.effectiveErrors} err</span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="card-footer-strip">
                    <div className="card-score-badge-cluster">
                      <span className="badge badge-emerald font-mono font-bold">{row.marks}</span>
                      <span className="card-rank-sub text-xs text-emerald-700 font-semibold">{row.status}</span>
                    </div>

                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button 
                        className="btn-inspect-diff-action"
                        onClick={() => onViewResult(row.id)}
                      >
                        <Eye size={13} />
                        <span>Inspect</span>
                        <ArrowRight size={12} className="arrow-icon" />
                      </button>
                      <button 
                        className="btn-inspect-diff-action"
                        onClick={() => generateCompletionCertificatePdf(user, row)}
                        style={{ background: '#FAF7F2', borderColor: '#DFD4C6', color: '#991B1B' }}
                        title="Download Verified Merit Certificate PDF"
                      >
                        <Award size={13} />
                        <span>Certificate</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
