import React, { useState, useMemo } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  AlertCircle,
  ArrowRight,
  X
} from 'lucide-react';
import { TYPING_TESTS } from '../data/mockData';
import EditorialSelect from '../components/EditorialSelect';

export default function TypingTestsPage({
  onStartTypingTest,
  typingTests = TYPING_TESTS,
  hasActivePass = true,
  onOpenPricing
}) {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [selectedLang, setSelectedLang] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');

  const allTypingExercises = hasActivePass ? (typingTests && typingTests.length > 0 ? typingTests : TYPING_TESTS) : [];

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

  return (
    <div
      className="typing-studio-page-container"
      style={{
        backgroundColor: '#FBF8F3',
        color: '#231418',
        minHeight: '100%',
        maxWidth: '1400px',
        width: '100%',
        margin: '0 auto',
        padding: 0
      }}
    >
      {/* =========================================================================
          UNIFIED SEARCH & DROPDOWN TOOLBAR (STENO VAULT PARITY)
          ========================================================================= */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '20px'
        }}
      >
        {/* Left: Wide Search Input */}
        <div
          className="console-search-box"
          style={{
            position: 'relative',
            width: '420px',
            flex: '0 0 420px',
            maxWidth: '100%'
          }}
        >
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: '13px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#7A675E',
              pointerEvents: 'none'
            }}
          />
          <input
            type="text"
            placeholder="Search exercises by title, bench, or keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E0D8',
              borderRadius: '10px',
              padding: search ? '9px 32px 9px 36px' : '9px 14px 9px 36px',
              width: '100%',
              boxSizing: 'border-box',
              color: '#231418',
              fontSize: '13px',
              outline: 'none'
            }}
          />
          {search && (
            <button
              type="button"
              className="console-search-clear"
              onClick={() => setSearch('')}
              title="Clear search"
              style={{ right: '8px', backgroundColor: 'transparent', color: '#7A675E' }}
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Right: Dropdowns + Showing Count + View Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginLeft: 'auto' }}>
          <EditorialSelect
            value={selectedLang}
            onChange={(val) => setSelectedLang(val)}
            options={[
              { value: 'All', label: 'All Layouts' },
              { value: 'English', label: 'English QWERTY' },
              { value: 'Hindi (Kruti Dev)', label: 'Hindi Kruti Dev 010' },
              { value: 'Hindi (Mangal)', label: 'Hindi Mangal Inscript' }
            ]}
          />

          <EditorialSelect
            value={selectedDifficulty}
            onChange={(val) => setSelectedDifficulty(val)}
            options={[
              { value: 'All', label: 'All Difficulties' },
              { value: 'Easy', label: 'Easy' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Hard', label: 'Hard' }
            ]}
          />

          <EditorialSelect
            value={sortBy}
            onChange={(val) => setSortBy(val)}
            options={[
              { value: 'default', label: 'Official Order' },
              { value: 'words-asc', label: 'Speed: Low to High' },
              { value: 'words-desc', label: 'Speed: High to Low' },
              { value: 'difficulty', label: 'Difficulty Level' }
            ]}
          />

          <span style={{ fontSize: '12.5px', color: '#7A675E', whiteSpace: 'nowrap', margin: '0 4px' }}>
            Showing <strong style={{ color: '#231418' }}>{filtered.length}</strong> {filtered.length === 1 ? 'drill' : 'drills'}
          </span>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E0D8',
              borderRadius: '10px',
              padding: '2px',
              gap: '2px',
              height: '36px',
              boxSizing: 'border-box'
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              title="Grid view"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '7px',
                border: 'none',
                backgroundColor: viewMode === 'grid' ? '#F5F2ED' : 'transparent',
                color: viewMode === 'grid' ? '#231418' : '#7A675E',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title="List view"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '7px',
                border: 'none',
                backgroundColor: viewMode === 'list' ? '#F5F2ED' : 'transparent',
                color: viewMode === 'list' ? '#231418' : '#7A675E',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================================
          DRILL CARDS GRID OR COMPACT LIST VIEW
          ========================================================================= */}
      {!hasActivePass ? (
        <div
          className="typing-empty-results-box"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px dashed #E5E0D8',
            borderRadius: '14px',
            padding: '3rem 1.5rem',
            textAlign: 'center',
            color: '#7A675E'
          }}
        >
          <AlertCircle size={36} style={{ color: '#991B1B', margin: '0 auto 0.65rem' }} />
          <h3 style={{ color: '#231418', margin: '0 0 0.35rem' }}>No Active Subscription Plan</h3>
          <p style={{ margin: '0 0 1.25rem', color: '#7A675E' }}>
            You can use your account freely, and typing exercises will appear here once you activate a pass.
          </p>
          {onOpenPricing && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onOpenPricing}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <span>View Subscription &amp; Passes</span>
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="typing-empty-results-box"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px dashed #E5E0D8',
            borderRadius: '14px',
            padding: '2.5rem 1.5rem',
            textAlign: 'center',
            color: '#7A675E'
          }}
        >
          <AlertCircle size={36} style={{ color: '#991B1B', margin: '0 auto 0.65rem' }} />
          <h3 style={{ color: '#231418', margin: '0 0 0.35rem' }}>No matching typing exercises found</h3>
          <p style={{ margin: 0, color: '#7A675E' }}>Try clearing your search terms or selecting "All Layouts" to see available drills.</p>
          <button
            type="button"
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
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '18px',
            alignItems: 'stretch'
          }}
        >
          {filtered.map((item) => {
            const excerpt = item.passageText ? item.passageText.trim() : 'Government official passage transcription exercise...';
            const shortLang = isHindiTest(item) ? 'Hindi' : 'English';

            return (
              <div
                key={item.id}
                className="typing-dossier-card"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #EAE4DC',
                  borderRadius: '14px',
                  padding: '20px 22px',
                  boxShadow: '0 1px 2px rgba(35, 20, 24, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between'
                }}
              >
                <div style={{ marginBottom: '16px' }}>
                  {/* Top Header Row */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: 500,
                      color: '#5C5452',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {item.authority || 'Civil Court Bench'}
                    </span>

                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <span
                        className="font-mono"
                        style={{
                          backgroundColor: '#F5F2ED',
                          border: '1px solid #E2DCD3',
                          borderRadius: '6px',
                          padding: '2px 8px',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          color: '#231418',
                          lineHeight: 1.4
                        }}
                      >
                        {item.targetSpeed || '35 WPM'}
                      </span>
                      <span style={{
                        color: '#7A675E',
                        fontSize: '12px',
                        fontWeight: 500
                      }}>
                        {shortLang}
                      </span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 style={{
                    fontFamily: 'inherit',
                    fontSize: '16px',
                    fontWeight: 700,
                    lineHeight: 1.35,
                    color: '#231418',
                    marginTop: '12px',
                    marginBottom: 0
                  }}>
                    {item.name}
                  </h3>

                  {/* 2-Line Passage Excerpt */}
                  <p style={{
                    fontFamily: 'inherit',
                    fontSize: '13px',
                    lineHeight: 1.55,
                    color: '#6E5B52',
                    marginTop: '8px',
                    marginBottom: 0,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {excerpt}
                  </p>
                </div>

                {/* Divider & Single-CTA Footer */}
                <div style={{ borderTop: '1px solid #EFEAE2', marginTop: 'auto', paddingTop: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                    <div style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '12px',
                      color: '#6E5B52',
                      fontVariantNumeric: 'tabular-nums',
                      whiteSpace: 'nowrap'
                    }}>
                      <span>{item.time || '10 Mins'}</span>
                      <span>•</span>
                      <span>{item.words} w</span>
                      <span>•</span>
                      <span>95% Pass</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onStartTypingTest(item)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        backgroundColor: '#231418',
                        color: '#FAF6F0',
                        border: 'none',
                        borderRadius: '9999px',
                        padding: '7px 16px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        flexShrink: 0
                      }}
                    >
                      <span>Start Test</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #EAE4DC',
            borderRadius: '14px',
            overflow: 'hidden'
          }}
        >
          {filtered.map((item, idx) => {
            const shortLang = isHindiTest(item) ? 'Hindi' : 'English';
            return (
              <div
                key={item.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  padding: '14px 20px',
                  borderBottom: idx === filtered.length - 1 ? 'none' : '1px solid #EFEAE2',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ minWidth: '240px', flex: '1 1 320px' }}>
                  <div style={{ fontSize: '12px', color: '#3D2E32', fontWeight: 500, marginBottom: '2px' }}>
                    {item.authority || 'Civil Court Bench'}
                  </div>
                  <div style={{ fontSize: '15px', color: '#231418', fontWeight: 700 }}>
                    {item.name}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
                  <span
                    className="font-mono"
                    style={{
                      backgroundColor: '#F5F2ED',
                      border: '1px solid #E2DCD3',
                      borderRadius: '6px',
                      padding: '2px 8px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      color: '#231418'
                    }}
                  >
                    {item.targetSpeed || '35 WPM'}
                  </span>
                  <span style={{ fontSize: '12px', color: '#7A675E', minWidth: '48px' }}>{shortLang}</span>
                  <span style={{ fontSize: '12px', color: '#6E5B52', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                    {item.time || '10 Mins'} • {item.words} w • 95% Pass
                  </span>
                  <button
                    type="button"
                    onClick={() => onStartTypingTest(item)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      backgroundColor: '#231418',
                      color: '#FAF6F0',
                      border: 'none',
                      borderRadius: '9999px',
                      padding: '7px 16px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <span>Start Test</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
