'use client';
import { useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

const SUBJECTS = [
  {
    id: 'aiml',
    name: 'AIML',
    full: 'Artificial Intelligence & Machine Learning',
    teacher: 'Dr. Raj Sharma',
    icon: '🧠',
    color: '#6366f1',
    code: 'AIML-401',
    students: 34,
    tests: 7,
    avgScore: 81,
    sem: 'Sem VII',
    desc: 'Covers intelligent agents, search algorithms, ML models, neural networks, and AI applications.',
  },
  {
    id: 'dbms',
    name: 'DBMS',
    full: 'Database Management System',
    teacher: 'Prof. Neha Verma',
    icon: '🗄️',
    color: '#10b981',
    code: 'DBMS-301',
    students: 29,
    tests: 6,
    avgScore: 74,
    sem: 'Sem V',
    desc: 'ER modeling, normalization, SQL queries, transactions, concurrency control, and indexing.',
  },
  {
    id: 'oops',
    name: 'OOPS',
    full: 'Object Oriented Programming',
    teacher: 'Dr. Amit Kulkarni',
    icon: '🔷',
    color: '#06b6d4',
    code: 'OOP-201',
    students: 41,
    tests: 9,
    avgScore: 79,
    sem: 'Sem V',
    desc: 'Encapsulation, inheritance, polymorphism, abstraction, design patterns, and interface design.',
  },
  {
    id: 'iot',
    name: 'IOT',
    full: 'Internet of Things',
    teacher: 'Prof. Neha Verma',
    icon: '📡',
    color: '#f59e0b',
    code: 'IOT-302',
    students: 23,
    tests: 4,
    avgScore: 72,
    sem: 'Sem VI',
    desc: 'IoT architecture, embedded systems, MQTT protocol, sensor integration, and edge computing.',
  },
];

const AI_FEATURES = [
  { icon: '🤖', text: 'Generates up to 40 questions per lecture' },
  { icon: '📋', text: 'Displays 15 questions per test' },
  { icon: '🔀', text: 'Questions are shuffled every attempt' },
];

export default function AdminSubjects() {
  const { user } = useAuth();
  const router   = useRouter();

  useEffect(() => {
    if (user && user.role !== 'admin') router.push('/login');
  }, [user]);

  const totalStudents = SUBJECTS.reduce((a, s) => a + s.students, 0);
  const totalTests    = SUBJECTS.reduce((a, s) => a + s.tests, 0);
  const avgScore      = Math.round(SUBJECTS.reduce((a, s) => a + s.avgScore, 0) / SUBJECTS.length);

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <div className="page-title">📚 Subjects</div>
            <div className="page-subtitle">Manage subjects and AI question generation settings</div>
          </div>
        </div>

        <div className="page-body">

          {/* AI Feature Banner */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.15))',
            border: '1px solid rgba(99,102,241,0.35)',
            borderRadius: 14, padding: '18px 24px', marginBottom: 24,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <span style={{ fontSize: 30 }}>🤖</span>
              <div>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: 16 }}>
                  AI Question Generation — Active for All Subjects
                </div>
                <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>
                  The AI engine automatically generates and manages a dynamic question pool for every subject below.
                </div>
              </div>
              <span style={{
                marginLeft: 'auto', background: 'rgba(16,185,129,0.2)', color: '#10b981',
                borderRadius: 20, padding: '4px 14px', fontSize: 12, fontWeight: 700,
                border: '1px solid rgba(16,185,129,0.35)', whiteSpace: 'nowrap',
              }}>● LIVE</span>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {AI_FEATURES.map((f, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: 'rgba(255,255,255,0.06)', borderRadius: 10,
                  padding: '10px 18px', flex: '1 1 200px',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}>
                  <span style={{ fontSize: 22 }}>{f.icon}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600 }}>{f.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid mb-6">
            <div className="stat-card"><div className="stat-icon blue">📚</div><div><div className="stat-value">{SUBJECTS.length}</div><div className="stat-label">Total Subjects</div></div></div>
            <div className="stat-card"><div className="stat-icon purple">👥</div><div><div className="stat-value">{totalStudents}</div><div className="stat-label">Students Enrolled</div></div></div>
            <div className="stat-card"><div className="stat-icon green">📝</div><div><div className="stat-value">{totalTests}</div><div className="stat-label">Tests Conducted</div></div></div>
            <div className="stat-card"><div className="stat-icon orange">🎯</div><div><div className="stat-value">{avgScore}%</div><div className="stat-label">Platform Avg Score</div></div></div>
            <div className="stat-card"><div className="stat-icon cyan">🤖</div><div><div className="stat-value">40</div><div className="stat-label">Questions/Pool</div></div></div>
            <div className="stat-card"><div className="stat-icon orange">📋</div><div><div className="stat-value">15</div><div className="stat-label">Shown Per Test</div></div></div>
          </div>

          {/* Subject Cards */}
          <div className="section-title" style={{ marginBottom: 16 }}>All Subjects ({SUBJECTS.length})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {SUBJECTS.map((s, i) => (
              <div key={s.id} className="glass-card" style={{ padding: '24px 28px', borderLeft: `5px solid ${s.color}` }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 24, alignItems: 'start' }}>

                  {/* Left — subject info */}
                  <div>
                    <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 12 }}>
                      <div style={{
                        width: 56, height: 56, borderRadius: 14,
                        background: `${s.color}22`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30,
                      }}>{s.icon}</div>
                      <div>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <span style={{
                            background: `${s.color}22`, color: s.color,
                            borderRadius: 8, padding: '3px 12px',
                            fontWeight: 900, fontSize: 15, letterSpacing: '0.5px',
                          }}>{s.name}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{s.code} · {s.sem}</span>
                        </div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 16, marginTop: 4 }}>{s.full}</div>
                      </div>
                    </div>

                    <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16, lineHeight: 1.6 }}>{s.desc}</p>

                    {/* Metrics row */}
                    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                      {[
                        { label: 'Assigned Teacher', val: s.teacher, color: 'var(--text-primary)', icon: '👨‍🏫' },
                        { label: 'Students',          val: s.students, color: 'var(--accent-blue)', icon: '👥' },
                        { label: 'Tests Conducted',   val: s.tests,    color: 'var(--accent-purple)', icon: '📝' },
                        { label: 'Avg Score',         val: `${s.avgScore}%`, color: s.avgScore >= 78 ? 'var(--accent-green)' : 'var(--accent-orange)', icon: '🎯' },
                      ].map(m => (
                        <div key={m.label} style={{ minWidth: 120 }}>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{m.icon} {m.label}</div>
                          <div style={{ fontWeight: 700, color: m.color, fontSize: 15 }}>{m.val}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right — AI feature panel */}
                  <div style={{
                    background: 'rgba(99,102,241,0.07)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    borderRadius: 12, padding: '16px 20px',
                    minWidth: 240,
                  }}>
                    <div style={{ fontWeight: 700, color: 'var(--accent-blue)', fontSize: 13, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>🤖</span> AI Question Generation
                    </div>
                    {AI_FEATURES.map((f, fi) => (
                      <div key={fi} style={{
                        display: 'flex', alignItems: 'center', gap: 10,
                        padding: '8px 0',
                        borderBottom: fi < AI_FEATURES.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                      }}>
                        <span style={{
                          width: 28, height: 28, borderRadius: 8,
                          background: 'rgba(99,102,241,0.15)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14,
                          flexShrink: 0,
                        }}>{f.icon}</span>
                        <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{f.text}</span>
                      </div>
                    ))}
                    <div style={{ marginTop: 12 }}>
                      <span style={{
                        background: 'rgba(16,185,129,0.15)', color: '#10b981',
                        border: '1px solid rgba(16,185,129,0.3)',
                        borderRadius: 8, padding: '4px 12px', fontSize: 12, fontWeight: 700,
                      }}>✅ Active</span>
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
