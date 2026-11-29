import React, { useState, useMemo } from 'react';
import { 
  Keyboard, 
  Play, 
  Clock, 
  FileText, 
  Search, 
  Sparkles,
  Zap,
  Target,
  ShieldCheck,
  Award,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Eye,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  BookOpen,
  ArrowRight,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  X,
  Flame,
  ChevronRight,
  TrendingUp,
  FileCheck
} from 'lucide-react';
import { TYPING_TESTS } from '../data/mockData';
import CustomSelect from '../components/CustomSelect';
import HindiKeyboardModal from '../components/HindiKeyboardModal';

export default function TypingTestsPage({ onStartTypingTest, typingTests = TYPING_TESTS }) {
  const [selectedLang, setSelectedLang] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [previewTest, setPreviewTest] = useState(null);
  const [previewFontSize, setPreviewFontSize] = useState(16);
  const [showKeyboardModal, setShowKeyboardModal] = useState(false);

  const languages = ['All', 'English', 'Hindi (Kruti Dev)', 'Hindi (Mangal)'];
  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

  const allTypingExercises = typingTests && typingTests.length > 0 ? typingTests : TYPING_TESTS;

  const isKrutiTest = (t) => {
    const str = `${t?.language || ''} ${t?.name || ''} ${t?.category || ''}`.toLowerCase();
    return str.includes('kruti') || str.includes('कृति') || str.includes('dev 010') || str.includes('dev010');
  };

  const isMangalTest = (t) => {
    const str = `${t?.language || ''} ${t?.name || ''} ${t?.category || ''}`.toLowerCase();
    return str.includes('mangal') || str.includes('मंगल') || str.includes('inscript') || str.includes('remington');
  };

  const isHindiTest = (t) => {
    const str = `${t?.language || ''} ${t?.name || ''}`.toLowerCase();
    return isKrutiTest(t) || isMangalTest(t) || str.includes('hindi') || str.includes('हिंदी');
  };

  const isEnglishTest = (t) => {
    const str = `${t?.language || ''}`.toLowerCase();
    return str.includes('english') || (!isHindiTest(t));
  };

  // Counts
  const engCount = useMemo(() => allTypingExercises.filter(isEnglishTest).length, [allTypingExercises]);
  const krutiCount = useMemo(() => allTypingExercises.filter(t => isKrutiTest(t) || (isHindiTest(t) && !isMangalTest(t))).length, [allTypingExercises]);
  const mangalCount = useMemo(() => allTypingExercises.filter(isMangalTest).length, [allTypingExercises]);
  const diffCounts = useMemo(() => ({
    All: allTypingExercises.length,
    Easy: allTypingExercises.filter(t => t.difficulty === 'Easy').length,
    Medium: allTypingExercises.filter(t => t.difficulty === 'Medium').length,
    Hard: allTypingExercises.filter(t => t.difficulty === 'Hard').length,
  }), [allTypingExercises]);

  // Filtered and sorted tests
  const filtered = useMemo(() => {
    return allTypingExercises.filter((t) => {
      let matchesLang = true;
      if (selectedLang === 'English') {
        matchesLang = isEnglishTest(t);
      } else if (selectedLang.includes('Kruti')) {
        matchesLang = isKrutiTest(t) || (isHindiTest(t) && !isMangalTest(t));
      } else if (selectedLang.includes('Mangal')) {
        matchesLang = isMangalTest(t);
      } else if (selectedLang !== 'All') {
        matchesLang = t.language === selectedLang || t.language?.includes(selectedLang);
      }

      const matchesDiff = selectedDifficulty === 'All' || t.difficulty === selectedDifficulty;
      const query = search.toLowerCase();
      const matchesSearch = 
        t.name.toLowerCase().includes(query) ||
        (t.authority && t.authority.toLowerCase().includes(query)) ||
        (t.category && t.category.toLowerCase().includes(query)) ||
        (t.passageText && t.passageText.toLowerCase().includes(query));
      return matchesLang && matchesDiff && matchesSearch;
    }).sort((a, b) => {
      if (sortBy === 'words-asc') return a.words - b.words;
      if (sortBy === 'words-desc') return b.words - a.words;
      if (sortBy === 'difficulty') {
        const order = { Easy: 1, Medium: 2, Hard: 3 };
        return order[a.difficulty] - order[b.difficulty];
      }
      return 0;
    });
  }, [allTypingExercises, selectedLang, selectedDifficulty, search, sortBy]);

  // Warmup drill
  const warmupDrill = useMemo(() => {
    return (
      allTypingExercises.find(t => isEnglishTest(t) && t.difficulty === 'Easy') ||
      allTypingExercises.find(isEnglishTest) ||
      allTypingExercises[0]
    );
  }, [allTypingExercises]);

  return (
    <div
      className="typing-studio-page-container"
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
          COMPACT EXECUTIVE STUDIO HEADER + QUICK WARMUP BAR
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
              <span>SSC &amp; High Court Keystroke Lab</span>
            </span>
            <span style={{ fontSize: '11.5px', fontWeight: 600, color: '#8A7B7E' }}>
              Target: 35 / 30 WPM &middot; 95% Accuracy &middot; {allTypingExercises.length} {allTypingExercises.length === 1 ? 'Drill' : 'Drills'}
            </span>
          </div>

          <h1 style={{ fontFamily: 'inherit', fontSize: '24px', fontWeight: 700, color: '#231418', margin: '10px 0 4px', letterSpacing: '-0.02em', lineHeight: 1.2 }} spellCheck="false">
            Digital Typing Studio &amp; Keystroke Lab
          </h1>
          <p style={{ fontSize: '13.5px', color: '#594A4D', margin: 0, maxWidth: '640px', lineHeight: 1.5 }}>
            Supports English QWERTY, Hindi Kruti Dev 010, and Mangal Inscript with strict backspace lock and word-level accuracy telemetry.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setShowKeyboardModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 18px',
              borderRadius: '9999px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #DFD4C6',
              color: '#231418',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
            title="View Kruti Dev 010 Alt-Codes and Mangal Inscript Keymap"
          >
            <Keyboard size={14} color="#991B1B" />
            <span>Hindi Keymap &amp; Alt-Codes</span>
          </button>

          <button 
            type="button"
            disabled={!warmupDrill}
            onClick={() => warmupDrill && onStartTypingTest(warmupDrill)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              backgroundColor: '#991B1B',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '9999px',
              padding: '9px 20px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: warmupDrill ? 'pointer' : 'not-allowed',
              whiteSpace: 'nowrap'
            }}
          >
            <Play size={14} fill="currentColor" />
            <span>60-Sec Warmup Sprint</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* =========================================================================
          ADVANCED FILTER & DISCOVERY CONSOLE
          ========================================================================= */}
      <div
        className="typing-console-panel"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E8DFD3',
          borderRadius: '16px',
          padding: '18px 22px',
          boxShadow: '0 4px 16px rgba(35, 20, 24, 0.03)'
        }}
      >
        <div className="console-top-row">
          {/* Search Box */}
          <div className="console-search-box">
            <Search size={18} className="search-icon-decor" />
            <input
              type="text"
              placeholder="Search by exercise name, legal/memo keywords, or exam body..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search ? (
              <button 
                className="console-search-clear" 
                onClick={() => setSearch('')}
                title="Clear search"
              >
                <X size={15} />
              </button>
            ) : (
              <span className="search-kbd-badge">Ctrl K</span>
            )}
          </div>

          {/* Sort Controls */}
          <div className="console-actions-cluster">
            <div className="console-sort-wrap">
              <CustomSelect
                className="filter-custom-select console-custom-select"
                value={sortBy}
                onChange={(val) => setSortBy(val)}
                prefixIcon={<SlidersHorizontal size={14} className="text-muted" />}
                options={[
                  { value: 'default', label: 'Sort: Official Order' },
                  { value: 'words-asc', label: 'Word Count: Low to High' },
                  { value: 'words-desc', label: 'Word Count: High to Low' },
                  { value: 'difficulty', label: 'Difficulty Level' }
                ]}
              />
            </div>

            {/* View Mode Toggle */}
            <div className="view-mode-toggle-group">
              <button 
                className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Cards Grid View"
              >
                <LayoutGrid size={16} />
              </button>
              <button 
                className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Compact Syllabus Table"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Segmented Pills */}
        <div className="console-pills-row">
          <div className="segmented-filter-cluster">
            <span className="filter-cluster-label">Keyboard Layout:</span>
            <div className="segmented-pills-wrap">
              <button 
                className={`segmented-pill ${selectedLang === 'All' ? 'active' : ''}`}
                onClick={() => setSelectedLang('All')}
              >
                <span>All Layouts</span>
                <span className="pill-count-bubble">{allTypingExercises.length}</span>
              </button>
              <button 
                className={`segmented-pill ${selectedLang === 'English' ? 'active' : ''}`}
                onClick={() => setSelectedLang('English')}
              >
                <span>English QWERTY</span>
                <span className="pill-count-bubble">{engCount}</span>
              </button>
              <button 
                className={`segmented-pill ${selectedLang === 'Hindi (Kruti Dev)' ? 'active' : ''}`}
                onClick={() => setSelectedLang('Hindi (Kruti Dev)')}
              >
                <span>Hindi Kruti Dev 010</span>
                <span className="pill-count-bubble">{krutiCount}</span>
              </button>
              <button 
                className={`segmented-pill ${selectedLang === 'Hindi (Mangal)' ? 'active' : ''}`}
                onClick={() => setSelectedLang('Hindi (Mangal)')}
              >
                <span>Hindi Mangal Inscript</span>
                <span className="pill-count-bubble">{mangalCount}</span>
              </button>
            </div>
          </div>

          {/* Difficulty Filter */}
          <div className="difficulty-pills-cluster">
            <span className="filter-cluster-label">Benchmark:</span>
            <div className="segmented-pills-wrap">
              {difficulties.map((diff) => (
                <button
                  key={diff}
                  className={`diff-pill ${selectedDifficulty === diff ? 'active' : ''} diff-${diff.toLowerCase()}`}
                  onClick={() => setSelectedDifficulty(diff)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: selectedDifficulty === diff ? '#231418' : '#FAF7F2',
                    color: selectedDifficulty === diff ? '#FAF6F0' : '#594A4D',
                    border: `1px solid ${selectedDifficulty === diff ? '#231418' : '#E5DBD0'}`,
                    borderRadius: '9999px',
                    padding: '5px 14px',
                    fontSize: '12px',
                    fontWeight: selectedDifficulty === diff ? 600 : 500,
                    cursor: 'pointer'
                  }}
                >
                  <span>{diff === 'All' ? 'All Difficulties' : diff}</span>
                  <span className="pill-count-bubble">{diffCounts[diff]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Query Status Bar */}
        <div className="console-status-bar">
          <div className="status-text">
            Showing <strong className="text-slate-800">{filtered.length}</strong> of {allTypingExercises.length} calibrated {allTypingExercises.length === 1 ? 'test' : 'tests'}
            {selectedLang !== 'All' && <span> • Layout: <em>{selectedLang}</em></span>}
            {selectedDifficulty !== 'All' && <span> • Difficulty: <em>{selectedDifficulty}</em></span>}
            {search && <span> • Query: "<em>{search}</em>"</span>}
          </div>

          {(selectedLang !== 'All' || selectedDifficulty !== 'All' || search || sortBy !== 'default') && (
            <button 
              className="btn-reset-filters"
              onClick={() => {
                setSelectedLang('All');
                setSelectedDifficulty('All');
                setSearch('');
                setSortBy('default');
              }}
            >
              <RotateCcw size={12} />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* =========================================================================
          MAIN TEST CONTENT: GRID VIEW OR TABLE VIEW
          ========================================================================= */}
      {filtered.length === 0 ? (
        <div className="typing-empty-results-box">
          <AlertCircle size={40} className="text-amber-500 mb-3" />
          <h3>No matching typing exercises found</h3>
          <p>Try clearing your search terms or selecting "All Layouts" and "All Difficulties" to see available drills.</p>
          <button 
            className="btn btn-secondary mt-4"
            onClick={() => {
              setSelectedLang('All');
              setSelectedDifficulty('All');
              setSearch('');
              setSortBy('default');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div
          className="typing-dossier-grid"
          style={{
            marginTop: '20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))',
            gap: '18px',
            alignItems: 'stretch'
          }}
        >
          {filtered.map((item) => {
            const excerpt = item.passageText ? item.passageText.slice(0, 150) + '...' : 'Government official passage transcription exercise...';
            const isHard = item.difficulty === 'Hard';

            return (
              <div
                key={item.id}
                className="typing-dossier-card"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E8DFD3',
                  borderRadius: '18px',
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 6px 20px rgba(35, 20, 24, 0.035)'
                }}
              >
                {/* Card Top Authority & Badges */}
                <div className="card-authority-strip" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      backgroundColor: '#FAF7F2',
                      color: '#594A4D',
                      border: '1px solid #E5DBD0',
                      borderRadius: '9999px',
                      padding: '3px 10px',
                      fontSize: '11px',
                      fontWeight: 600
                    }}
                  >
                    <ShieldCheck size={12} />
                    <span>{item.authority || 'SSC Standard'}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: '#EFE7DC',
                        color: '#231418',
                        borderRadius: '9999px',
                        padding: '3px 10px',
                        fontSize: '11px',
                        fontWeight: 600
                      }}
                    >
                      <Keyboard size={11} />
                      <span>{item.language}</span>
                    </span>
                    <span
                      style={{
                        backgroundColor: isHard ? '#FCEEEE' : '#FAF7F2',
                        color: isHard ? '#991B1B' : '#594A4D',
                        border: isHard ? '1px solid #EED2D2' : '1px solid #DFD4C6',
                        borderRadius: '9999px',
                        padding: '3px 10px',
                        fontSize: '11px',
                        fontWeight: 600
                      }}
                    >
                      {item.difficulty}
                    </span>
                  </div>
                </div>

                {/* Card Header & Title */}
                <h3
                  className="card-exercise-heading"
                  style={{
                    fontFamily: 'inherit',
                    fontSize: '17px',
                    fontWeight: 700,
                    lineHeight: 1.35,
                    color: '#231418',
                    marginTop: '14px',
                    marginBottom: '12px'
                  }}
                >
                  {item.name}
                </h3>

                {/* Passage Preview Excerpt Box */}
                <div
                  className="card-passage-excerpt-box"
                  style={{
                    backgroundColor: '#FAF7F2',
                    border: '1px solid #EDE5DA',
                    borderLeft: '3px solid #991B1B',
                    borderRadius: '12px',
                    padding: '12px 14px',
                    minHeight: '96px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.08em', color: '#8A7B7E', textTransform: 'uppercase', marginBottom: '6px' }}>
                    <FileText size={11} />
                    <span>MASTER PASSAGE EXCERPT</span>
                  </div>
                  <p
                    style={{
                      fontFamily: 'inherit',
                      fontSize: '13px',
                      lineHeight: 1.55,
                      color: '#594A4D',
                      margin: 0,
                      display: '-webkit-box',
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    "{excerpt}"
                  </p>
                </div>

                {/* 4-Column Recessed Spec Grid */}
                <div
                  style={{
                    marginTop: '16px',
                    padding: '10px 12px',
                    backgroundColor: '#FBF8F3',
                    border: '1px solid #EDE5DA',
                    borderRadius: '10px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                    gap: '8px'
                  }}
                >
                  <div>
                    <span style={{ display: 'block', fontSize: '9.5px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>TIME</span>
                    <strong className="font-mono" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#231418', marginTop: '2px' }}>{item.time}</strong>
                  </div>
                  <div>
                    <span style={{ display: 'block', fontSize: '9.5px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>WORDS</span>
                    <strong className="font-mono" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#231418', marginTop: '2px' }}>{item.words}</strong>
                  </div>
                  <div>
                    <span style={{ display: 'block', fontSize: '9.5px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>TARGET</span>
                    <strong className="font-mono" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#231418', marginTop: '2px' }}>{item.targetSpeed || '35 WPM'}</strong>
                  </div>
                  <div>
                    <span style={{ display: 'block', fontSize: '9.5px', color: '#8A7B7E', textTransform: 'uppercase', fontWeight: 600 }}>PASS</span>
                    <strong className="font-mono" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#231418', marginTop: '2px' }}>95%</strong>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button 
                    type="button"
                    onClick={() => setPreviewTest(item)}
                    title="Inspect passage details and word count"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      backgroundColor: '#FFFFFF',
                      color: '#231418',
                      border: '1px solid #DFD4C6',
                      borderRadius: '9999px',
                      padding: '9px 16px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <Eye size={15} />
                    <span>Inspect</span>
                  </button>

                  <button 
                    type="button"
                    onClick={() => onStartTypingTest(item)}
                    style={{
                      flex: 1,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      backgroundColor: '#231418',
                      color: '#FAF6F0',
                      border: 'none',
                      borderRadius: '9999px',
                      padding: '9px 18px',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <Keyboard size={16} />
                    <span>Launch Speed Test</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* =========================================================================
            SYLLABUS TABLE VIEW
            ========================================================================= */
        <div className="typing-syllabus-table-wrapper">
          <table className="typing-syllabus-table">
            <thead>
              <tr>
                <th>Exercise & Authority</th>
                <th>Layout</th>
                <th>Words</th>
                <th>Time</th>
                <th>Target Speed</th>
                <th>Difficulty</th>
                <th>Passage Preview</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const isHindi = item.language.includes('Hindi');
                const dots = item.difficultyDots || (item.difficulty === 'Easy' ? 1 : item.difficulty === 'Medium' ? 2 : 3);
                const snippet = item.passageText ? item.passageText.slice(0, 65) + '...' : 'Official passage...';

                return (
                  <tr key={item.id} className="table-row-hover">
                    <td>
                      <div className="table-exercise-title">{item.name}</div>
                      <div className="table-exercise-authority">
                        <ShieldCheck size={12} className="text-stone-600 inline mr-1" />
                        <span>
                          {item.authority || 'SSC Standard'}
                          {item.category && item.authority && item.category.toLowerCase() !== item.authority.toLowerCase() ? ` • ${item.category}` : ''}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className={`layout-pill ${isHindi ? 'pill-hindi' : 'pill-english'}`}>
                        {item.language}
                      </span>
                    </td>
                    <td className="font-mono font-semibold">{item.words}</td>
                    <td>{item.time}</td>
                    <td>
                      <span className="font-mono font-semibold text-amber-600">{item.targetSpeed || '35 WPM'}</span>
                    </td>
                    <td>
                      <div className="difficulty-gauge-dots">
                        <span className={`gauge-dot ${dots >= 1 ? 'filled filled-' + item.difficulty.toLowerCase() : ''}`} />
                        <span className={`gauge-dot ${dots >= 2 ? 'filled filled-' + item.difficulty.toLowerCase() : ''}`} />
                        <span className={`gauge-dot ${dots >= 3 ? 'filled filled-' + item.difficulty.toLowerCase() : ''}`} />
                        <span className="gauge-text">{item.difficulty}</span>
                      </div>
                    </td>
                    <td className="table-snippet-col font-serif">
                      "{snippet}"
                    </td>
                    <td className="text-right">
                      <div className="table-actions-group">
                        <button 
                          className="table-btn-preview" 
                          onClick={() => setPreviewTest(item)}
                          title="Inspect Passage"
                        >
                          <Eye size={14} />
                        </button>
                        <button 
                          className="table-btn-launch"
                          onClick={() => onStartTypingTest(item)}
                        >
                          <Keyboard size={14} />
                          <span>Start</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* =========================================================================
          PASSAGE INSPECTION & SYLLABUS PREVIEW MODAL
          ========================================================================= */}
      {previewTest && (
        <div className="passage-preview-modal-backdrop" onClick={() => setPreviewTest(null)}>
          <div className="passage-preview-modal-dialog" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="preview-modal-header">
              <div className="modal-title-cluster">
                <div className="modal-badge-row">
                  <span className="badge badge-blue">
                    <ShieldCheck size={12} className="mr-1" />
                    {previewTest.authority || 'SSC Standard'}
                  </span>
                  <span className={`badge ${previewTest.language.includes('Hindi') ? 'badge-amber' : 'badge-emerald'}`}>
                    <Keyboard size={12} className="mr-1" />
                    {previewTest.language}
                  </span>
                  <span className="badge badge-purple">{previewTest.difficulty} Level</span>
                </div>
                <h2 className="preview-modal-title">{previewTest.name}</h2>
              </div>

              <button 
                className="modal-close-icon-btn"
                onClick={() => setPreviewTest(null)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Toolbar: Font Size Controls */}
            <div className="preview-modal-toolbar">
              <div className="toolbar-left-stats">
                <span>Total Words: <strong>{previewTest.words}</strong></span>
                <span>•</span>
                <span>Exam Time: <strong>{previewTest.time}</strong></span>
                <span>•</span>
                <span>Target Speed: <strong>{previewTest.targetSpeed || '35 WPM'}</strong></span>
              </div>

              <div className="toolbar-zoom-ctrl">
                <span className="zoom-label">Preview Font Size:</span>
                <button 
                  className="zoom-btn"
                  onClick={() => setPreviewFontSize(Math.max(13, previewFontSize - 2))}
                  title="Decrease font size"
                >
                  <ZoomOut size={14} />
                </button>
                <span className="font-mono text-sm">{previewFontSize}px</span>
                <button 
                  className="zoom-btn"
                  onClick={() => setPreviewFontSize(Math.min(22, previewFontSize + 2))}
                  title="Increase font size"
                >
                  <ZoomIn size={14} />
                </button>
              </div>
            </div>

            {/* Modal Body: Passage Text */}
            <div className="preview-modal-body">
              <div 
                className="preview-passage-card font-serif"
                style={{ fontSize: `${previewFontSize}px`, lineHeight: 1.7 }}
              >
                {previewTest.passageText}
              </div>

              {/* Exam Rules & Time Table */}
              <div className="preview-timetable-card">
                <h4 className="timetable-heading">Speed Velocity Benchmark Timetable</h4>
                <div className="timetable-grid">
                  <div className="time-metric-box">
                    <div className="time-metric-wpm">35 WPM</div>
                    <div className="time-metric-result">
                      {Math.ceil(previewTest.words / 35)}m {Math.round(((previewTest.words / 35) % 1) * 60)}s
                    </div>
                    <div className="time-metric-note">SSC CGL Standard</div>
                  </div>
                  <div className="time-metric-box">
                    <div className="time-metric-wpm">45 WPM</div>
                    <div className="time-metric-result">
                      {Math.ceil(previewTest.words / 45)}m {Math.round(((previewTest.words / 45) % 1) * 60)}s
                    </div>
                    <div className="time-metric-note">High Court Clerk</div>
                  </div>
                  <div className="time-metric-box">
                    <div className="time-metric-wpm">60 WPM</div>
                    <div className="time-metric-result">
                      {Math.ceil(previewTest.words / 60)}m {Math.round(((previewTest.words / 60) % 1) * 60)}s
                    </div>
                    <div className="time-metric-note">Mastery Velocity</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="preview-modal-footer">
              <div className="footer-notice">
                <AlertCircle size={15} className="text-amber-500 mr-2 flex-shrink-0" />
                <span>Anti-cheat active: Window switches and unauthorized key shortcuts will trigger warnings.</span>
              </div>

              <div className="footer-btns">
                <button 
                  className="btn btn-secondary"
                  onClick={() => setPreviewTest(null)}
                >
                  Close Preview
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    const target = previewTest;
                    setPreviewTest(null);
                    onStartTypingTest(target);
                  }}
                >
                  <Keyboard size={16} />
                  <span>Start This Examination</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Hindi Alt-Codes & Mangal Reference Modal */}
      <HindiKeyboardModal 
        isOpen={showKeyboardModal} 
        onClose={() => setShowKeyboardModal(false)} 
      />
    </div>
  );
}
