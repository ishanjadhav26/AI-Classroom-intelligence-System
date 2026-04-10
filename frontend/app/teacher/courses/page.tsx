'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

const COURSES = [
  { id: 'ai',  name: 'Artificial Intelligence', code: 'AI-401',  sem: 'Sem VII',  students: 34, status: 'Ongoing',   icon: '🧠', color: '#6366f1', start: 'Jan 2024', desc: 'Core AI concepts, search, planning, intelligent agents, and NLP fundamentals.' },
  { id: 'ml',  name: 'Machine Learning',        code: 'ML-402',  sem: 'Sem VII',  students: 27, status: 'Ongoing',   icon: '🤖', color: '#8b5cf6', start: 'Jan 2024', desc: 'Supervised & unsupervised learning, regression, classification, model evaluation.' },
  { id: 'dl',  name: 'Deep Learning',           code: 'DL-403',  sem: 'Sem VIII', students: 19, status: 'Ongoing',   icon: '🔬', color: '#06b6d4', start: 'Feb 2024', desc: 'CNNs, RNNs, Transformers, GANs, and modern deep learning architectures.' },
  { id: 'dsa', name: 'Data Structures',         code: 'DSA-201', sem: 'Sem IV',   students: 38, status: 'Completed', icon: '📊', color: '#10b981', start: 'Jul 2023', desc: 'Arrays, linked lists, trees, graphs, sorting, and algorithmic complexity.' },
  { id: 'py',  name: 'Python Programming',      code: 'PY-101',  sem: 'Sem III',  students: 45, status: 'Completed', icon: '🐍', color: '#f59e0b', start: 'Jan 2023', desc: 'Python basics, OOP, file handling, libraries, and scripting for data tasks.' },
  { id: 'db',  name: 'Database Management',     code: 'DBMS-301',sem: 'Sem V',    students: 31, status: 'Completed', icon: '🗄️', color: '#ef4444', start: 'Jul 2023', desc: 'ER diagrams, normalization, SQL queries, transactions, and indexing.' },
];

export default function TeacherCourses() {
  const { user } = useAuth();
  const router   = useRouter();

  useEffect(() => {
    if (user && user.role !== 'teacher') router.push('/login');
  }, [user]);

  const [expanded, setExpanded] = useState<string | null>(null);

  const ongoing   = COURSES.filter(c => c.status === 'Ongoing');
  const completed = COURSES.filter(c => c.status === 'Completed');

  const CourseCard = ({ c }: { c: typeof COURSES[0] }) => {
    const isOpen = expanded === c.id;
    return (
      <div
        className="glass-card"
        style={{ padding: '20px 24px', borderTop: `3px solid ${c.color}`, cursor: 'pointer', transition: 'all 0.2s' }}
        onClick={() => setExpanded(isOpen ? null : c.id)}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: `${c.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>
              {c.icon}
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 16 }}>{c.name}</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{c.code} · {c.sem}</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>👥 {c.students}</span>
            <span className={`badge ${c.status === 'Ongoing' ? 'badge-green' : 'badge-orange'}`}>
              {c.status === 'Ongoing' ? '🟢 Ongoing' : '✅ Completed'}
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: 18, transition: 'transform 0.2s', transform: isOpen ? 'rotate(180deg)' : 'none' }}>▾</span>
          </div>
        </div>

        {isOpen && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 14 }}>{c.desc}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
              {[
                { label: 'Started',   value: c.start },
                { label: 'Students',  value: c.students },
                { label: 'Semester',  value: c.sem },
              ].map(m => (
                <div key={m.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '10px 14px' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{m.label}</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <div className="page-title">My Courses</div>
            <div className="page-subtitle">All courses you teach or have taught</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => router.push('/teacher')}>← Dashboard</button>
        </div>

        <div className="page-body">
          {/* Stats */}
          <div className="stats-grid mb-6">
            <div className="stat-card"><div className="stat-icon blue">📚</div><div><div className="stat-value">{COURSES.length}</div><div className="stat-label">Total Courses</div></div></div>
            <div className="stat-card"><div className="stat-icon green">🟢</div><div><div className="stat-value">{ongoing.length}</div><div className="stat-label">Ongoing</div></div></div>
            <div className="stat-card"><div className="stat-icon orange">✅</div><div><div className="stat-value">{completed.length}</div><div className="stat-label">Completed</div></div></div>
            <div className="stat-card"><div className="stat-icon purple">👥</div><div><div className="stat-value">{COURSES.reduce((a, c) => a + c.students, 0)}</div><div className="stat-label">Total Students</div></div></div>
          </div>

          {/* Currently Teaching */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{ width: 4, height: 20, borderRadius: 2, background: 'var(--accent-green)' }} />
              <div className="section-title" style={{ margin: 0 }}>Currently Teaching ({ongoing.length})</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {ongoing.map(c => <CourseCard key={c.id} c={c} />)}
            </div>
          </div>

          {/* Previously Taught */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div style={{ width: 4, height: 20, borderRadius: 2, background: 'var(--text-muted)' }} />
              <div className="section-title" style={{ margin: 0 }}>Previously Taught ({completed.length})</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, opacity: 0.85 }}>
              {completed.map(c => <CourseCard key={c.id} c={c} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
