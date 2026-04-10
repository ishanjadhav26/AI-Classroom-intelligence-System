'use client';
import { useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useStore } from '@/lib/store';

// ─── Comprehensive pre-seeded mock results ───────────────────────────────────
const MOCK_RESULTS = [
  {
    id: 1, name: 'AI Foundations Assessment',     code: 'AI1234', score: 13, total: 15,
    accuracy: 87, timeTaken: '14m 32s', date: '12 Mar 2024',
    label: 'Excellent',
    feedback: 'Excellent performance! Strong understanding of core AI principles and search algorithms.',
  },
  {
    id: 2, name: 'Machine Learning Basics Quiz',  code: 'ML5678', score: 11, total: 15,
    accuracy: 73, timeTaken: '18m 05s', date: '15 Mar 2024',
    label: 'Good',
    feedback: 'Good effort! Review decision tree concepts and improve accuracy in classification problems.',
  },
  {
    id: 3, name: 'Search Algorithms Test',        code: 'AI9012', score: 9,  total: 15,
    accuracy: 60, timeTaken: '22m 14s', date: '18 Mar 2024',
    label: 'Average',
    feedback: 'Needs improvement. Focus on BFS/DFS traversal differences and heuristic functions.',
  },
  {
    id: 4, name: 'Neural Networks Deep Dive',     code: 'DL3456', score: 14, total: 15,
    accuracy: 93, timeTaken: '11m 48s', date: '21 Mar 2024',
    label: 'Excellent',
    feedback: 'Outstanding! Near-perfect score on backpropagation and activation functions.',
  },
  {
    id: 5, name: 'Data Structures Mid-Term',      code: 'DS7890', score: 10, total: 15,
    accuracy: 67, timeTaken: '19m 22s', date: '25 Mar 2024',
    label: 'Good',
    feedback: 'Good attempt. Brush up on graph traversal and time complexity of sorting algorithms.',
  },
  {
    id: 6, name: 'Python OOP Assessment',         code: 'PY2345', score: 12, total: 15,
    accuracy: 80, timeTaken: '15m 50s', date: '29 Mar 2024',
    label: 'Good',
    feedback: 'Well done! Minor gaps in polymorphism and abstract classes — revise once.',
  },
  {
    id: 7, name: 'Knowledge Repr. Quiz',          code: 'AI6789', score: 8,  total: 15,
    accuracy: 53, timeTaken: '24m 00s', date: '2 Apr 2024',
    label: 'Average',
    feedback: 'Needs more practice. Focus on propositional logic and semantic networks.',
  },
  {
    id: 8, name: 'ML Model Evaluation Test',      code: 'ML0011', score: 12, total: 15,
    accuracy: 80, timeTaken: '16m 40s', date: '5 Apr 2024',
    label: 'Good',
    feedback: 'Good performance! Understand precision vs recall trade-offs more deeply.',
  },
];

const perf = (accuracy: number) => {
  if (accuracy >= 85) return { label: 'Excellent',    cls: 'badge-green',  color: '#10b981', icon: '🏆', bar: 'var(--accent-green)' };
  if (accuracy >= 65) return { label: 'Good',         cls: 'badge-blue',   color: '#3b82f6', icon: '👍', bar: 'var(--accent-blue)'  };
  return                     { label: 'Needs Work',   cls: 'badge-orange', color: '#f59e0b', icon: '📚', bar: 'var(--accent-orange)'};
};

function formatTime(sec: number) {
  const m = Math.floor(sec / 60); const s = sec % 60;
  return `${m}m ${s.toString().padStart(2, '0')}s`;
}

export default function StudentResults() {
  const { user } = useAuth();
  const router   = useRouter();
  const { submissions } = useStore();

  useEffect(() => {
    if (user && user.role !== 'student') router.push('/login');
  }, [user]);

  // Merge live submissions into display list
  const liveResults = [...submissions]
    .filter(s => s.studentName === user?.name)
    .reverse()
    .map((s, i) => ({
      id: 1000 + i,
      name: `${s.testCode} Assessment`,
      code: s.testCode,
      score: s.score,
      total: 15,
      accuracy: s.accuracy,
      timeTaken: formatTime(s.timeTaken),
      date: s.submittedAt.toLocaleDateString('en-IN'),
      label: s.accuracy >= 85 ? 'Excellent' : s.accuracy >= 65 ? 'Good' : 'Average',
      feedback: s.accuracy >= 85
        ? 'Excellent performance! Keep up the great work.'
        : s.accuracy >= 65
          ? 'Good attempt. Review the incorrect answers to improve further.'
          : 'Needs improvement. Focus on the core concepts and retake the test.',
    }));

  const allResults = [...liveResults, ...MOCK_RESULTS];

  const avgAccuracy = Math.round(allResults.reduce((a, r) => a + r.accuracy, 0) / allResults.length);
  const bestScore   = Math.max(...allResults.map(r => r.accuracy));
  const excellent   = allResults.filter(r => r.accuracy >= 85).length;

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <div className="page-title">My Results</div>
            <div className="page-subtitle">Your test history and performance breakdown</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => router.push('/student')}>
            🚀 Take a New Test
          </button>
        </div>

        <div className="page-body">
          {/* Summary Stats */}
          <div className="stats-grid mb-6">
            <div className="stat-card">
              <div className="stat-icon blue">📝</div>
              <div><div className="stat-value">{allResults.length}</div><div className="stat-label">Tests Taken</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">🎯</div>
              <div><div className="stat-value">{avgAccuracy}%</div><div className="stat-label">Avg Accuracy</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple">🏆</div>
              <div><div className="stat-value">{bestScore}%</div><div className="stat-label">Best Score</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange">⭐</div>
              <div><div className="stat-value">{excellent}</div><div className="stat-label">Excellent Results</div></div>
            </div>
          </div>

          {/* Result Cards */}
          <div className="section-title" style={{ marginBottom: 14 }}>
            📋 All Test Results ({allResults.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {allResults.map((r, i) => {
              const p = perf(r.accuracy);
              return (
                <div key={r.id} className="glass-card" style={{ padding: '20px 24px', borderLeft: `4px solid ${p.color}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    {/* Left: rank + title */}
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <div style={{
                        width: 40, height: 40, borderRadius: 10, background: `${p.color}22`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 20,
                      }}>
                        {p.icon}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 15 }}>{r.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                          <code style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>{r.code}</code>
                          &nbsp;·&nbsp; 📅 {r.date}
                        </div>
                      </div>
                    </div>

                    {/* Right: badge */}
                    <span className={`badge ${p.cls}`} style={{ fontSize: 12, padding: '4px 14px' }}>
                      {p.icon} {p.label}
                    </span>
                  </div>

                  {/* Metrics row */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 14 }}>
                    {[
                      { label: 'Score',    value: `${r.score}/${r.total}`, color: p.color },
                      { label: 'Accuracy', value: `${r.accuracy}%`,       color: p.color },
                      { label: 'Time',     value: r.timeTaken,            color: 'var(--text-secondary)' },
                    ].map(m => (
                      <div key={m.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '10px 14px', textAlign: 'center' }}>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{m.label}</div>
                        <div style={{ fontWeight: 800, fontSize: 18, color: m.color }}>{m.value}</div>
                      </div>
                    ))}
                  </div>

                  {/* Accuracy bar */}
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Performance</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: p.bar }}>{r.accuracy}%</span>
                    </div>
                    <div style={{ height: 7, background: 'rgba(255,255,255,0.06)', borderRadius: 6, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${r.accuracy}%`, background: p.bar, borderRadius: 6 }} />
                    </div>
                  </div>

                  {/* Feedback */}
                  <div style={{
                    background: `${p.color}0d`,
                    border: `1px solid ${p.color}33`,
                    borderRadius: 10, padding: '10px 14px',
                    display: 'flex', gap: 10, alignItems: 'flex-start',
                  }}>
                    <span style={{ fontSize: 16, marginTop: 1 }}>💬</span>
                    <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      <strong style={{ color: p.color }}>Feedback: </strong>{r.feedback}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
