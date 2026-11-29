import React, { useState, useEffect, useMemo } from 'react';
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Gauge, 
  FileText, 
  Download, 
  RotateCcw, 
  BarChart2, 
  Trophy
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../services/api';
import { generateCandidateDossierPdf } from '../utils/pdfGenerator';
import { evaluateTranscription } from '../utils/diffEvaluation';

export default function EvaluationResult({ 
  submission = {}, 
  user,
  onRetake, 
  onBackToDashboard, 
  onBackToTests 
}) {
  const safeSubmission = submission || {};
  const test = safeSubmission.test || { 
    id: 'sample',
    title: 'Exam Practice Assessment', 
    passageText: 'The learned counsel appearing on behalf of the appellant has contended before this Court that the findings recorded by the High Court are contrary to the evidence on record.', 
    speed: 80,
    category: 'SSC & High Court'
  };
  const typedText = safeSubmission.typedText || '';
  const timeTakenSecs = safeSubmission.timeTakenSecs || 60;
  const backspaceCount = safeSubmission.backspaceCount || 0;
  const tabSwitchWarnings = safeSubmission.tabSwitchWarnings || 0;
  const [filterMode, setFilterMode] = useState('all');
  const [activeTab, setActiveTab] = useState('diff');
  const [leaderboardRows, setLeaderboardRows] = useState([]);

  useEffect(() => {
    let active = true;
    api.tests.getLeaderboard()
      .then((res) => {
        if (active && res?.success && Array.isArray(res.leaderboard)) {
          setLeaderboardRows(res.leaderboard);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  // Compute accurate LCS-based word alignment and official metrics
  const evalMetrics = useMemo(() => {
    return evaluateTranscription(test.passageText, typedText, timeTakenSecs);
  }, [test.passageText, typedText, timeTakenSecs]);

  const {
    diffTokens,
    masterWords,
    userWords,
    totalMasterWords,
    totalTypedWords,
    correctCount,
    fullMistakes,
    halfMistakes,
    effectiveErrors,
    errorPercentage,
    accuracy,
    grossWpm,
    netWpm,
    isQualified
  } = evalMetrics;

  const missingCount = halfMistakes || 0;

  useEffect(() => {
    if (accuracy >= 80) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}
    }
  }, [accuracy]);

  const filteredTokens = diffTokens.filter((token) => {
    if (filterMode === 'errors') return token.type === 'wrong';
    if (filterMode === 'missing') return token.type === 'missing';
    return true;
  });

  return (
    <div className="evaluation-result-page">
      <div className="scorecard-hero clean-scorecard-card">
        {/* Top Header Bar */}
        <div className="scorecard-top-bar">
          <div className="badge-row">
            <span className="eval-badge eval-badge-blue">Official SSC / High Court Marking</span>
            <span className={`eval-badge ${accuracy >= 90 ? 'eval-badge-emerald' : accuracy >= 80 ? 'eval-badge-amber' : 'eval-badge-rose'}`}>
              Grade: {accuracy >= 95 ? 'A+ (Passed • Merit Rank)' : accuracy >= 80 ? 'B (Qualified)' : 'Needs Practice (Speed Cutoff)'}
            </span>
          </div>
          <div className="scorecard-actions-btn-group">
            <button 
              className="btn-scorecard-action outline" 
              onClick={() => generateCandidateDossierPdf(user, {
                name: test.title || test.name || 'Official Examination Bench',
                category: test.category || 'Skill Test Evaluation',
                speed: `${grossWpm} WPM`,
                marks: `${accuracy}%`,
                fullMistakes,
                halfMistakes,
                effectiveErrors,
                totalWords: totalMasterWords,
                typedWords: totalTypedWords,
                status: isQualified ? 'Qualified' : 'Needs Practice',
                statusType: isQualified ? 'qualified' : 'disqualified',
                date: new Date().toLocaleDateString('en-GB')
              })}
              title="Download official candidate PDF merit scorecard"
            >
              <Download size={14} />
              <span>Download Scorecard PDF</span>
            </button>
            <button className="btn-scorecard-action primary" onClick={onRetake}>
              <RotateCcw size={14} />
              <span>Retake Test</span>
            </button>
          </div>
        </div>

        {/* 5 KPI Metric Cards */}
        <div className="scorecard-main-stats-grid">
          {/* Card 1: Final Accuracy (Hero Card) */}
          <div className={`scorecard-kpi-box hero-kpi-card ${accuracy >= 80 ? 'passing' : 'failing'}`}>
            <div className="kpi-header-row">
              <span className="kpi-micro-title">FINAL ACCURACY</span>
              <Award size={16} className={accuracy >= 80 ? 'text-emerald' : 'text-rose'} />
            </div>
            <div className="kpi-value-container">
              <span className="kpi-giant-stat font-mono">{accuracy}%</span>
            </div>
            <p className="kpi-footer-note">
              Marked strictly under official SSC Grade C/D guidelines
            </p>
          </div>

          {/* Card 2: Net Transcription Speed */}
          <div className="scorecard-kpi-box">
            <div className="kpi-header-row">
              <span className="kpi-micro-title">NET SPEED</span>
              <Gauge size={16} className="text-royal-blue" />
            </div>
            <div className="kpi-value-container">
              <span className="kpi-primary-stat font-mono">{netWpm}</span>
              <span className="kpi-unit-pill">WPM</span>
            </div>
            <p className="kpi-footer-note">
              Gross Speed: <strong>{grossWpm} WPM</strong>
            </p>
          </div>

          {/* Card 3: Words Correct */}
          <div className="scorecard-kpi-box">
            <div className="kpi-header-row">
              <span className="kpi-micro-title">WORDS CORRECT</span>
              <CheckCircle2 size={16} className="text-emerald" />
            </div>
            <div className="kpi-value-container">
              <span className="kpi-primary-stat text-emerald font-mono">{correctCount}</span>
              <span className="kpi-ratio-denominator font-mono">/ {totalMasterWords}</span>
            </div>
            <p className="kpi-footer-note">
              Total Typed: <strong>{userWords.length} words</strong>
            </p>
          </div>

          {/* Card 4: Total Penalties / Errors */}
          <div className="scorecard-kpi-box">
            <div className="kpi-header-row">
              <span className="kpi-micro-title">TOTAL PENALTIES</span>
              <XCircle size={16} className="text-rose" />
            </div>
            <div className="kpi-value-container">
              <span className="kpi-primary-stat text-rose font-mono">{fullMistakes + missingCount}</span>
              <span className="kpi-unit-pill text-rose">errors</span>
            </div>
            <p className="kpi-footer-note">
              <strong>{fullMistakes}</strong> wrong • <strong>{missingCount}</strong> omitted
            </p>
          </div>

          {/* Card 5: Keystroke & Test Integrity */}
          <div className="scorecard-kpi-box">
            <div className="kpi-header-row">
              <span className="kpi-micro-title">INTEGRITY & BKSP</span>
              <AlertCircle size={16} className="text-amber" />
            </div>
            <div className="kpi-value-container">
              <span className="kpi-primary-stat font-mono">{backspaceCount}</span>
              <span className="kpi-unit-pill">strikes</span>
            </div>
            <p className="kpi-footer-note">
              <strong>{tabSwitchWarnings}</strong> tab switches detected
            </p>
          </div>
        </div>
      </div>

      <div className="eval-tabs-row">
        <button 
          className={`eval-tab-btn ${activeTab === 'diff' ? 'active' : ''}`}
          onClick={() => setActiveTab('diff')}
        >
          <FileText size={16} />
          <span>Word-by-Word Diff Inspection</span>
        </button>
        <button 
          className={`eval-tab-btn ${activeTab === 'leaderboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('leaderboard')}
        >
          <Trophy size={16} />
          <span>Batch Ranking & Leaderboard</span>
        </button>
        <button 
          className={`eval-tab-btn ${activeTab === 'rules' ? 'active' : ''}`}
          onClick={() => setActiveTab('rules')}
        >
          <BarChart2 size={16} />
          <span>Evaluation Formula Guide</span>
        </button>
      </div>

      {activeTab === 'diff' && (
        <div className="diff-inspector-panel glass-panel">
          <div className="diff-controls-bar">
            <div className="legend-pills">
              <span className="legend-item"><span className="diff-char-correct">Correct</span></span>
              <span className="legend-item"><span className="diff-char-wrong">Spelling Error</span></span>
              <span className="legend-item"><span className="diff-char-missing">Omitted / Missed</span></span>
              <span className="legend-item"><span className="diff-char-extra">Extra Inserted</span></span>
            </div>

            <div className="filter-buttons-group ml-auto">
              <button 
                className={`filter-pill ${filterMode === 'all' ? 'active' : ''}`}
                onClick={() => setFilterMode('all')}
              >
                All Words ({diffTokens.length})
              </button>
              <button 
                className={`filter-pill ${filterMode === 'errors' ? 'active text-rose' : ''}`}
                onClick={() => setFilterMode('errors')}
              >
                Errors Only ({fullMistakes})
              </button>
              <button 
                className={`filter-pill ${filterMode === 'missing' ? 'active text-amber' : ''}`}
                onClick={() => setFilterMode('missing')}
              >
                Missing Only ({missingCount})
              </button>
            </div>
          </div>

          <div className="tokens-stream-container">
            {filteredTokens.map((token, idx) => {
              if (token.type === 'correct') {
                return (
                  <span key={idx} className="diff-token correct">
                    {token.user}{' '}
                  </span>
                );
              }
              if (token.type === 'wrong') {
                return (
                  <span key={idx} className="diff-token wrong">
                    <del>{token.user}</del>
                    <ins>{token.master}</ins>{' '}
                  </span>
                );
              }
              if (token.type === 'missing') {
                return (
                  <span key={idx} className="diff-token missing">
                    [{token.master}]{' '}
                  </span>
                );
              }
              if (token.type === 'extra') {
                return (
                  <span key={idx} className="diff-token extra">
                    +{token.user}+{' '}
                  </span>
                );
              }
              return null;
            })}
          </div>
        </div>
      )}

      {activeTab === 'leaderboard' && (
        <div className="leaderboard-panel glass-panel">
          <div className="panel-header">
            <h3>Live Batch Leaderboard — {test.title}</h3>
            <span className="badge badge-indigo">
              {leaderboardRows.length} {leaderboardRows.length === 1 ? 'Candidate Evaluated' : 'Candidates Evaluated'}
            </span>
          </div>

          <div className="table-responsive">
            {leaderboardRows.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: '#6E5D61', fontSize: '14px' }}>
                No submitted candidate rankings recorded yet. Completed assessments appear here automatically.
              </div>
            ) : (
              <table className="leaderboard-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Candidate Name</th>
                    <th>Roll No</th>
                    <th>Speed</th>
                    <th>Mistakes</th>
                    <th>Marks (%)</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboardRows.map((item, idx) => {
                    const rank = idx + 1;
                    const isSelf = user?.rollNo && item.rollNo === user.rollNo;
                    return (
                      <tr key={item.id || rank} className={isSelf ? 'highlight-user-row' : ''}>
                        <td>
                          <span className={`rank-badge rank-${rank <= 3 ? rank : 'other'}`}>
                            #{rank}
                          </span>
                        </td>
                        <td>
                          <div className="candidate-name-cell">
                            <strong>{item.candidateName}{isSelf ? ' (You)' : ''}</strong>
                          </div>
                        </td>
                        <td className="font-mono">{item.rollNo || '—'}</td>
                        <td className="font-mono text-cyan">{item.speedNum} WPM</td>
                        <td className="font-mono text-rose">
                          {item.fullMistakes} Full / {item.halfMistakes} Half
                        </td>
                        <td>
                          <span className="badge badge-emerald font-mono">{Number(item.accuracyNum).toFixed(1)}%</span>
                        </td>
                        <td>{item.qualificationStatus}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="rules-panel glass-panel">
          <h3>Government Exam Evaluation Criteria (SSC & High Courts)</h3>
          <div className="rules-grid mt-3">
            <div className="rule-card">
              <h4>Full Mistakes (1 Mark Deduction)</h4>
              <ul>
                <li>Every omission of a word or figure.</li>
                <li>Every substitution of a wrong word or figure.</li>
                <li>Every addition of a word or figure not found in the passage.</li>
              </ul>
            </div>
            <div className="rule-card">
              <h4>Half Mistakes (0.5 Mark Deduction)</h4>
              <ul>
                <li>Spelling mistakes in English or Matra errors in Hindi.</li>
                <li>Wrong use of capital/small letters at the beginning of a sentence.</li>
                <li>Singular/plural transposition errors.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="eval-footer-nav mt-4">
        <div className="eval-footer-left-group">
          <button 
            className="btn btn-secondary" 
            onClick={onBackToTests || onBackToDashboard}
          >
            <span>← Back to Test Vault</span>
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={onBackToDashboard}
            style={{ marginLeft: '0.65rem' }}
          >
            <span>View Candidate Dashboard</span>
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginLeft: 'auto' }}>
          <button 
            className="btn btn-secondary"
            onClick={() => generateCandidateDossierPdf(user || { name: 'Shadab Khan', rollNo: 'SP-2026-084' }, {
              name: test.title,
              speed: `${netWpm} WPM`,
              speedNum: netWpm,
              marks: `${accuracy}%`,
              marksNum: accuracy,
              totalWords: totalMasterWords,
              typedWords: userWords.length,
              fullMistakes: fullMistakes,
              halfMistakes: missingCount,
              effectiveErrors: Math.round(fullMistakes + missingCount * 0.5)
            })}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <Download size={16} className="text-rose-600" />
            <span>Download Official PDF Dossier</span>
          </button>
          <button className="btn btn-primary" onClick={onRetake}>
            <RotateCcw size={16} />
            <span>Retake This Dictation</span>
          </button>
        </div>
      </div>
    </div>
  );
}
