'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

// ─── Leaderboard data sorted by score descending ─────────────────────────────
const RAW_STUDENTS = [
  { id: 's4',  name: 'Meera Reddy',      score: 95, accuracy: 94, tests: 10, email: 'meera@student.edu'   },
  { id: 's1',  name: 'Arjun Mehta',      score: 91, accuracy: 89, tests: 8,  email: 'arjun@student.edu'   },
  { id: 's10', name: 'Marcus Chen',      score: 90, accuracy: 88, tests: 8,  email: 'marcus@student.edu'  },
  { id: 's6',  name: 'Ananya Singh',     score: 88, accuracy: 86, tests: 9,  email: 'ananya@student.edu'  },
  { id: 's13', name: 'Sana Mirza',       score: 87, accuracy: 85, tests: 8,  email: 'sana@student.edu'    },
  { id: 's2',  name: 'Priya Desai',      score: 84, accuracy: 81, tests: 7,  email: 'priya@student.edu'   },
  { id: 's8',  name: 'Maya Kapoor',      score: 81, accuracy: 79, tests: 7,  email: 'maya@student.edu'    },
  { id: 's11', name: 'Tanvi Joshi',      score: 78, accuracy: 76, tests: 6,  email: 'tanvi@student.edu'   },
  { id: 's3',  name: 'Rohan Gupta',      score: 76, accuracy: 73, tests: 6,  email: 'rohan@student.edu'   },
  { id: 's14', name: 'Lucas Bernadette', score: 74, accuracy: 70, tests: 5,  email: 'lucas@student.edu'   },
  { id: 's7',  name: 'David Okafor',     score: 72, accuracy: 68, tests: 4,  email: 'david@student.edu'   },
  { id: 's5',  name: 'Kabeer Khan',      score: 68, accuracy: 64, tests: 5,  email: 'kabeer@student.edu'  },
  { id: 's15', name: 'Ishaan Bose',      score: 66, accuracy: 62, tests: 4,  email: 'ishaan@student.edu'  },
  { id: 's9',  name: 'Elias Thorne',     score: 63, accuracy: 59, tests: 3,  email: 'elias@student.edu'   },
  { id: 's12', name: 'Aditya Verma',     score: 55, accuracy: 50, tests: 2,  email: 'aditya@student.edu'  },
];

// Assign rank and difficulty based on rank
const LEADERBOARD = RAW_STUDENTS.map((s, i) => {
  const rank = i + 1;
  const difficulty: 'HARD' | 'MEDIUM' | 'EASY' =
    rank <= 4  ? 'HARD'   :
    rank <= 10 ? 'MEDIUM' : 'EASY';
  return { ...s, rank, difficulty };
});

const DIFFICULTY_STYLE = {
  HARD:   { bg: 'rgba(239,68,68,0.15)',   color: '#ef4444', label: '🔴 HARD'   },
  MEDIUM: { bg: 'rgba(245,158,11,0.15)',  color: '#f59e0b', label: '🟡 MEDIUM' },
  EASY:   { bg: 'rgba(16,185,129,0.15)',  color: '#10b981', label: '🟢 EASY'   },
};

const MEDAL = ['🥇', '🥈', '🥉'];
const AVATAR_GRADS = [
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
  'linear-gradient(135deg,#06b6d4,#3b82f6)',
  'linear-gradient(135deg,#10b981,#06b6d4)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#8b5cf6,#ec4899)',
];

export default function AdminLeaderboard() {
  const { user } = useAuth();
  const router   = useRouter();

  useEffect(() => {
    if (user && user.role !== 'admin') router.push('/login');
  }, [user]);

  const [filter, setFilter] = useState<'ALL' | 'HARD' | 'MEDIUM' | 'EASY'>('ALL');
  const [search, setSearch] = useState('');

  const visible = LEADERBOARD
    .filter(s => filter === 'ALL' || s.difficulty === filter)
    .filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  const hardCount   = LEADERBOARD.filter(s => s.difficulty === 'HARD').length;
  const mediumCount = LEADERBOARD.filter(s => s.difficulty === 'MEDIUM').length;
  const easyCount   = LEADERBOARD.filter(s => s.difficulty === 'EASY').length;
  const avgScore    = Math.round(LEADERBOARD.reduce((a, s) => a + s.score, 0) / LEADERBOARD.length);

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <div className="page-title">🏆 Leaderboard</div>
            <div className="page-subtitle">Student rankings with AI-adaptive difficulty assignment</div>
          </div>
        </div>

        <div className="page-body">

          {/* AI System Banner */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.18))',
            border: '1px solid rgba(99,102,241,0.35)',
            borderRadius: 14, padding: '16px 22px',
            display: 'flex', alignItems: 'center', gap: 16,
            marginBottom: 24,
          }}>
            <div style={{ fontSize: 36 }}>🤖</div>
            <div>
              <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: 16, marginBottom: 3 }}>
                Adaptive Difficulty System Active
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                Students are automatically assigned difficulty levels based on performance ranking.
                Rank 1–4 → <span style={{ color: '#ef4444', fontWeight: 700 }}>HARD</span> &nbsp;·&nbsp;
                Rank 5–10 → <span style={{ color: '#f59e0b', fontWeight: 700 }}>MEDIUM</span> &nbsp;·&nbsp;
                Rank 11+ → <span style={{ color: '#10b981', fontWeight: 700 }}>EASY</span>
              </div>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <span style={{
                background: 'rgba(16,185,129,0.2)', color: '#10b981',
                borderRadius: 20, padding: '4px 14px', fontSize: 12, fontWeight: 700,
                border: '1px solid rgba(16,185,129,0.35)',
              }}>● LIVE</span>
            </div>
          </div>

          {/* Summary stats */}
          <div className="stats-grid mb-6">
            {[
              { icon: '👥', val: LEADERBOARD.length, label: 'Total Students', cls: 'blue'   },
              { icon: '🎯', val: `${avgScore}%`,      label: 'Class Average', cls: 'purple' },
              { icon: '🔴', val: hardCount,           label: 'HARD Level',    cls: 'red'    },
              { icon: '🟡', val: mediumCount,         label: 'MEDIUM Level',  cls: 'orange' },
              { icon: '🟢', val: easyCount,           label: 'EASY Level',    cls: 'green'  },
              { icon: '🏆', val: LEADERBOARD[0].name.split(' ')[0], label: 'Top Performer', cls: 'cyan' },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
                <div><div className="stat-value" style={{ fontSize: typeof s.val === 'string' && s.val.length > 5 ? 18 : undefined }}>{s.val}</div><div className="stat-label">{s.label}</div></div>
              </div>
            ))}
          </div>

          {/* Top 3 Hero Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 28 }}>
            {LEADERBOARD.slice(0, 3).map((s, i) => (
              <div key={s.id} className="glass-card" style={{
                padding: '24px 20px', textAlign: 'center',
                border: i === 0 ? '2px solid rgba(245,158,11,0.5)' : '1px solid rgba(255,255,255,0.06)',
                position: 'relative', overflow: 'hidden',
              }}>
                {i === 0 && (
                  <div style={{ position: 'absolute', top: 0, right: 0, left: 0, height: 3, background: 'linear-gradient(90deg,#f59e0b,#ef4444)' }} />
                )}
                <div style={{ fontSize: 44, marginBottom: 10 }}>{MEDAL[i]}</div>
                <div style={{
                  width: 60, height: 60, borderRadius: '50%', background: AVATAR_GRADS[i],
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 900, fontSize: 24, color: 'white', margin: '0 auto 12px',
                }}>
                  {s.name[0]}
                </div>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: 16, marginBottom: 4 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>{s.tests} tests completed</div>
                <div style={{ fontSize: 28, fontWeight: 900, color: '#10b981', marginBottom: 8 }}>{s.score}%</div>
                <span style={{
                  background: DIFFICULTY_STYLE.HARD.bg, color: DIFFICULTY_STYLE.HARD.color,
                  borderRadius: 8, padding: '3px 12px', fontSize: 12, fontWeight: 700,
                }}>🔴 HARD</span>
              </div>
            ))}
          </div>

          {/* Filter + Search */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['ALL', 'HARD', 'MEDIUM', 'EASY'] as const).map(f => (
                <button key={f}
                  className={`btn ${filter === f ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  style={{ fontSize: 13 }}
                  onClick={() => setFilter(f)}>
                  {f === 'ALL' ? '🗂️ All' : f === 'HARD' ? '🔴 Hard' : f === 'MEDIUM' ? '🟡 Medium' : '🟢 Easy'}
                  {f !== 'ALL' && (
                    <span style={{ marginLeft: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: '1px 7px', fontSize: 11 }}>
                      {f === 'HARD' ? hardCount : f === 'MEDIUM' ? mediumCount : easyCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <input
              className="form-input"
              style={{ maxWidth: 220, fontSize: 13, padding: '8px 14px' }}
              placeholder="🔍 Search student..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* Full Leaderboard Table */}
          <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 70 }}>Rank</th>
                  <th>Student Name</th>
                  <th>Score</th>
                  <th>Accuracy</th>
                  <th>Tests Done</th>
                  <th>Difficulty Level</th>
                </tr>
              </thead>
              <tbody>
                {visible.map(s => {
                  const diff = DIFFICULTY_STYLE[s.difficulty];
                  return (
                    <tr key={s.id} style={s.rank <= 3 ? { background: 'rgba(245,158,11,0.04)' } : {}}>
                      {/* Rank */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                          {s.rank <= 3
                            ? <span style={{ fontSize: 22 }}>{MEDAL[s.rank - 1]}</span>
                            : <span style={{
                                width: 32, height: 32, borderRadius: '50%',
                                background: 'rgba(255,255,255,0.06)',
                                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                                fontWeight: 800, fontSize: 13, color: 'var(--text-muted)',
                              }}>#{s.rank}</span>
                          }
                        </div>
                      </td>

                      {/* Name */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: '50%',
                            background: AVATAR_GRADS[s.rank % AVATAR_GRADS.length],
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: 900, fontSize: 15, color: 'white',
                          }}>{s.name[0]}</div>
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{s.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* Score */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 60, height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${s.score}%`, background: s.score >= 85 ? 'var(--accent-green)' : s.score >= 70 ? 'var(--accent-blue)' : 'var(--accent-orange)', borderRadius: 4 }} />
                          </div>
                          <span style={{ fontWeight: 800, color: s.score >= 85 ? 'var(--accent-green)' : s.score >= 70 ? 'var(--accent-blue)' : 'var(--accent-orange)', fontSize: 15 }}>
                            {s.score}%
                          </span>
                        </div>
                      </td>

                      {/* Accuracy */}
                      <td style={{ fontWeight: 700, color: s.accuracy >= 80 ? 'var(--accent-green)' : s.accuracy >= 65 ? 'var(--accent-blue)' : 'var(--accent-orange)', fontSize: 15 }}>
                        {s.accuracy}%
                      </td>

                      {/* Tests */}
                      <td style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{s.tests}</td>

                      {/* Difficulty */}
                      <td>
                        <span style={{
                          background: diff.bg, color: diff.color,
                          borderRadius: 8, padding: '5px 14px',
                          fontSize: 13, fontWeight: 800,
                          border: `1px solid ${diff.color}44`,
                          letterSpacing: '0.3px',
                        }}>{diff.label}</span>
                      </td>
                    </tr>
                  );
                })}
                {visible.length === 0 && (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '32px 0', color: 'var(--text-muted)' }}>No students found.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: 24, marginTop: 16, justifyContent: 'center' }}>
            {(['HARD','MEDIUM','EASY'] as const).map(d => (
              <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-muted)' }}>
                <span style={{ width: 12, height: 12, borderRadius: '50%', background: DIFFICULTY_STYLE[d].color, display: 'inline-block' }} />
                <strong style={{ color: DIFFICULTY_STYLE[d].color }}>{d}</strong>
                — assigned to {d === 'HARD' ? 'Rank 1–4' : d === 'MEDIUM' ? 'Rank 5–10' : 'Rank 11+'}
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
