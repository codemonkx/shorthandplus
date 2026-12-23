import React, { useState } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  ArrowRight,
  X,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import { STENO_TESTS } from '../data/mockData';
import EditorialSelect from '../components/EditorialSelect';

export default function StenoTestsPage({
  onStartTest,
  tests = STENO_TESTS,
  hasActivePass = true,
  onOpenPricing
}) {
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSpeed, setSelectedSpeed] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('All');

  const categories = [
    'All',
    'SSC Steno Grade C & D',
    'Patna High Court',
    'Jharkhand High Court',
    'Allahabad High Court',
    'Parliament Reporter'
  ];

  const speeds = ['All', '80 WPM', '100 WPM', '120 WPM'];
  const languages = ['All', 'English', 'Hindi (Kruti Dev)'];

  const allStenoTests = hasActivePass ? (tests && tests.length > 0 ? tests : STENO_TESTS) : [];

  const filteredTests = allStenoTests.filter((test) => {
    const matchesSearch = test.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          test.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (test.passageText || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || test.category === selectedCategory;
    const matchesSpeed = selectedSpeed === 'All' || test.speed === selectedSpeed;
    const matchesLanguage = selectedLanguage === 'All' || test.language.includes(selectedLanguage);
    return matchesSearch && matchesCategory && matchesSpeed && matchesLanguage;
  });

  const hasActiveFilters = searchQuery !== '' || selectedCategory !== 'All' || selectedSpeed !== 'All' || selectedLanguage !== 'All';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedSpeed('All');
    setSelectedLanguage('All');
  };

  return (
    <div className="calm-vault-page">
      {/* 1. CALM & CLEAN AUDIO DICTATIONS FILTER BAR */}
      <div className="calm-filter-bar">
        {/* Search Input */}
        <div className="calm-search-box">
          <Search size={15} className="calm-search-icon" />
          <input
            type="text"
            placeholder="Search dictations by topic, court, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="calm-search-clear"
              onClick={() => setSearchQuery('')}
              title="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Filter Dropdowns, Status Count & View Toggle */}
        <div className="calm-filter-controls">
          {/* Category Dropdown */}
          <EditorialSelect
            value={selectedCategory}
            onChange={(val) => setSelectedCategory(val)}
            options={categories.map((c) => ({ value: c, label: c === 'All' ? 'All Exams' : c }))}
          />

          {/* Speed Dropdown */}
          <EditorialSelect
            value={selectedSpeed}
            onChange={(val) => setSelectedSpeed(val)}
            options={speeds.map((s) => ({ value: s, label: s === 'All' ? 'All Speeds' : s }))}
          />

          {/* Language Dropdown */}
          <EditorialSelect
            value={selectedLanguage}
            onChange={(val) => setSelectedLanguage(val)}
            options={languages.map((l) => ({ value: l, label: l === 'All' ? 'All Languages' : l }))}
          />

          {hasActiveFilters && (
            <button
              type="button"
              className="calm-reset-btn"
              onClick={handleResetFilters}
              title="Clear all filters"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
          )}

          <div className="calm-header-status-note" style={{ margin: '0 4px', whiteSpace: 'nowrap' }}>
            <span>
              Showing <strong>{filteredTests.length}</strong> {filteredTests.length === 1 ? 'dictation' : 'dictations'}
            </span>
          </div>

          {/* View Toggle */}
          <div className="calm-view-toggle">
            <button
              type="button"
              className={`calm-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={`calm-view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List view"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. CALM CARDS GRID OR LIST */}
      {viewMode === 'grid' ? (
        <div className="calm-cards-grid">
          {!hasActivePass ? (
            <div
              style={{
                gridColumn: '1 / -1',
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
                You can use your account freely, and stenography dictations will appear here once you activate a pass.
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
          ) : filteredTests.length === 0 ? (
            <div className="calm-empty-state">
              <p>No dictations match your selected filters.</p>
              <button
                type="button"
                className="calm-reset-btn inline-block mt-2"
                onClick={handleResetFilters}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            filteredTests.map((test) => (
              <div key={test.id} className="calm-test-card">
                {/* Top Row: Category & Badges */}
                <div className="calm-card-header">
                  <span className="calm-category-tag">{test.category}</span>
                  <div className="calm-badge-group font-mono">
                    <span className="calm-speed-tag">{test.speed}</span>
                    <span className="calm-lang-tag">{test.language.includes('Hindi') ? 'Hindi' : 'English'}</span>
                  </div>
                </div>

                {/* Card Title & Excerpt */}
                <div className="calm-card-body">
                  <h3 className="calm-card-title">{test.title}</h3>
                  <p className="calm-card-snippet">
                    {test.description || 'Standard examination audio dictation. Listen once, take down shorthand in your notepad, then transcribe within fixed time.'}
                  </p>
                </div>

                {/* Meta & Action Row */}
                <div className="calm-card-footer">
                  <div className="calm-meta-info font-mono">
                    <span>{test.duration}</span>
                    <span className="calm-dot">•</span>
                    <span>{test.totalWords} w</span>
                    <span className="calm-dot">•</span>
                    <span>{test.attempts != null ? `${test.attempts} taken` : 'Standard Exam'}</span>
                  </div>

                  <button
                    type="button"
                    className="calm-start-btn"
                    onClick={() => onStartTest && onStartTest(test.id)}
                    style={{
                      backgroundColor: '#231418',
                      color: '#FAF6F0',
                      borderRadius: '9999px',
                      padding: '8px 18px',
                      border: 'none'
                    }}
                  >
                    <span>Start Test</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* 3. CALM COMPACT LIST VIEW */
        <div className="calm-list-table">
          <div className="calm-list-header-row">
            <span className="th-cell th-title">Dictation Test</span>
            <span className="th-cell th-category">Examination</span>
            <span className="th-cell th-speed">Speed</span>
            <span className="th-cell th-lang">Language</span>
            <span className="th-cell th-specs">Duration & Words</span>
            <span className="th-cell th-attempts">Attempts</span>
            <span className="th-cell th-action"></span>
          </div>

          <div className="calm-list-body">
            {!hasActivePass ? (
            <div
              style={{
                gridColumn: '1 / -1',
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
                You can use your account freely, and stenography dictations will appear here once you activate a pass.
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
          ) : filteredTests.length === 0 ? (
              <div className="calm-empty-state" style={{ padding: '2rem' }}>
                <p>No dictations match your selected filters.</p>
                <button
                  type="button"
                  className="calm-reset-btn inline-block mt-2"
                  onClick={handleResetFilters}
                >
                  Clear Filters
                </button>
              </div>
            ) : filteredTests.map((test) => (
              <div key={test.id} className="calm-list-row">
                <div className="td-cell td-title font-medium text-slate-800">
                  {test.title}
                </div>
                <div className="td-cell td-category text-slate-600">
                  {test.category}
                </div>
                <div className="td-cell td-speed font-mono">
                  <span className="calm-speed-tag">{test.speed}</span>
                </div>
                <div className="td-cell td-lang text-slate-600">
                  {test.language}
                </div>
                <div className="td-cell td-specs font-mono text-slate-500">
                  {test.duration} • {test.totalWords} words
                </div>
                <div className="td-cell td-attempts font-mono text-slate-500">
                  {test.attempts != null ? test.attempts : '—'}
                </div>
                <div className="td-cell td-action text-right">
                  <button
                    type="button"
                    className="calm-start-btn"
                    onClick={() => onStartTest && onStartTest(test.id)}
                  >
                    <span>Start</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
