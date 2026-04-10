'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useStore } from '@/lib/store';

// ─── Rich mock data — always visible regardless of published tests ─────────────
const COURSES_DATA = [
  { id: 'ai',  name: 'Artificial Intelligence', code: 'AI-401' },
  { id: 'ml',  name: 'Machine Learning',        code: 'ML-402' },
  { id: 'dl',  name: 'Deep Learning',           code: 'DL-403' },
];

const TOPICS: Record<string, { name: string; progress: number; avgScore: number; difficulty: 'Easy' | 'Medium' | 'Hard'; students: number; tests: number }[]> = {
  ai: [
    { name: 'Introduction to AI',        progress: 100, avgScore: 88, difficulty: 'Easy',   students: 34, tests: 3 },
    { name: 'Intelligent Agents',        progress: 100, avgScore: 83, difficulty: 'Easy',   students: 34, tests: 2 },
    { name: 'Problem Solving Methods',   progress: 95,  avgScore: 78, difficulty: 'Medium', students: 32, tests: 4 },
    { name: 'Search Algorithms',         progress: 90,  avgScore: 75, difficulty: 'Medium', students: 31, tests: 3 },
    { name: 'Knowledge Representation',  progress: 78,  avgScore: 71, difficulty: 'Medium', students: 29, tests: 3 },
    { name: 'Machine Learning Basics',   progress: 65,  avgScore: 74, difficulty: 'Medium', students: 27, tests: 2 },
    { name: 'Neural Networks',           progress: 45,  avgScore: 68, difficulty: 'Hard',   students: 22, tests: 2 },
    { name: 'AI Applications',           progress: 22,  avgScore: 65, difficulty: 'Hard',   students: 14, tests: 1 },
  ],
  ml: [
    { name: 'Supervised Learning',         progress: 100, avgScore: 86, difficulty: 'Easy',   students: 27, tests: 3 },
    { name: 'Unsupervised Learning',       progress: 100, avgScore: 81, difficulty: 'Easy',   students: 27, tests: 2 },
    { name: 'Regression & Classification', progress: 92,  avgScore: 77, difficulty: 'Medium', students: 26, tests: 3 },
    { name: 'Decision Trees & Forests',    progress: 80,  avgScore: 73, difficulty: 'Medium', students: 25, tests: 3 },
    { name: 'SVM & Kernel Methods',        progress: 62,  avgScore: 70, difficulty: 'Hard',   students: 21, tests: 2 },
    { name: 'Ensemble Methods',            progress: 45,  avgScore: 67, difficulty: 'Hard',   students: 18, tests: 2 },
    { name: 'Model Evaluation & Tuning',   progress: 30,  avgScore: 64, difficulty: 'Medium', students: 15, tests: 1 },
  ],
  dl: [
    { name: 'Neural Network Foundations',  progress: 100, avgScore: 84, difficulty: 'Medium', students: 19, tests: 2 },
    { name: 'Backpropagation',             progress: 88,  avgScore: 76, difficulty: 'Hard',   students: 18, tests: 2 },
    { name: 'Convolutional Networks',      progress: 70,  avgScore: 72, difficulty: 'Hard',   students: 17, tests: 2 },
    { name: 'Recurrent Networks (LSTM)',   progress: 52,  avgScore: 69, difficulty: 'Hard',   students: 15, tests: 1 },
    { name: 'Attention & Transformers',    progress: 30,  avgScore: 66, difficulty: 'Hard',   students: 12, tests: 1 },
    { name: 'Generative Models (GANs)',    progress: 15,  avgScore: 62, difficulty: 'Hard',   students: 8,  tests: 1 },
  ],
};

const diffColor = (d: string) =>
  d === 'Easy' ? { bg: 'rgba(16,185,129,0.15)', color: '#10b981' } :
  d === 'Medium' ? { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' } :
  { bg: 'rgba(239,68,68,0.15)', color: '#ef4444' };

const progressColor = (p: number) =>
  p === 100 ? 'var(--accent-green)' : p >= 60 ? 'var(--accent-blue)' : 'var(--accent-orange)';

const progressLabel = (p: number) =>
  p === 100 ? { text: '✅ Completed', cls: 'badge-green' } :
  p >= 60   ? { text: '🔄 In Progress', cls: 'badge-blue' } :
              { text: '🔜 Starting', cls: 'badge-orange' };

export default function TeacherAnalytics() {
  const { user } = useAuth();
  const router = useRouter();
  const { tests, submissions } = useStore();

  useEffect(() => {
    if (user && user.role !== 'teacher') router.push('/login');
  }, [user]);

  const [selectedCourse, setSelectedCourse] = useState('ai');

  // Merge live test stats with mock course data
  const myTests = tests.filter(t => t.createdBy === user?.name);
  const mySubmissions = submissions.filter(s => myTests.some(t => t.id === s.testId));
  const liveAvgAcc = mySubmissions.length
    ? Math.round(mySubmissions.reduce((a, s) => a + s.accuracy, 0) / mySubmissions.length)
    : 0;

  const topics = TOPICS[selectedCourse] || [];
  const courseName = COURSES_DATA.find(c => c.id === selectedCourse)?.name || '';
  const completedTopics = topics.filter(t => t.progress === 100).length;
  const overallAvg = Math.round(topics.reduce((a, t) => a + t.avgScore, 0) / topics.length);
  const totalStudents = topics[0]?.students || 0;

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <div className="page-title">Analytics</div>
            <div className="page-subtitle">Topic-wise performance overview</div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => router.push('/teacher')}>
            ← Dashboard
          </button>
        </div>

        <div className="page-body">
          {/* Course Selector */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
            {COURSES_DATA.map(c => (
              <button key={c.id}
                className={`btn ${selectedCourse === c.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: 13 }}
                onClick={() => setSelectedCourse(c.id)}>
                {c.id === 'ai' ? '🧠' : c.id === 'ml' ? '🤖' : '🔬'} {c.name}
              </button>
            ))}
          </div>

          {/* Summary stats */}
          <div className="stats-grid mb-6">
            {[
              { icon: '📚', val: topics.length,     label: 'Total Topics',    cls: 'blue'   },
              { icon: '✅', val: completedTopics,    label: 'Completed',       cls: 'green'  },
              { icon: '🎯', val: `${overallAvg}%`,  label: 'Class Avg Score', cls: 'purple' },
              { icon: '👥', val: totalStudents,      label: 'Students',        cls: 'orange' },
              { icon: '📝', val: myTests.length + topics.reduce((a,t)=>a+t.tests,0), label: 'Total Tests', cls: 'cyan' },
              { icon: '🏆', val: liveAvgAcc > 0 ? `${liveAvgAcc}%` : `${overallAvg}%`, label: 'Live Avg', cls: 'green' },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
                <div><div className="stat-value">{s.val}</div><div className="stat-label">{s.label}</div></div>
              </div>
            ))}
          </div>

          {/* Overall progress bar */}
          <div className="glass-card" style={{ padding: '18px 24px', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 15 }}>
                📊 {courseName} — Overall Completion
              </span>
              <span style={{ fontWeight: 800, color: 'var(--accent-blue)', fontSize: 18 }}>
                {Math.round(topics.reduce((a, t) => a + t.progress, 0) / topics.length)}%
              </span>
            </div>
            <div style={{ height: 10, background: 'rgba(255,255,255,0.07)', borderRadius: 6, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.round(topics.reduce((a, t) => a + t.progress, 0) / topics.length)}%`,
                background: 'linear-gradient(90deg, var(--accent-blue), var(--accent-purple))',
                borderRadius: 6, transition: 'width 0.6s ease'
              }} />
            </div>
          </div>

          {/* Topic Cards */}
          <div className="section-title" style={{ marginBottom: 14 }}>
            🗂️ {courseName} — Topic Breakdown
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {topics.map((t, i) => {
              const diff = diffColor(t.difficulty);
              const lbl  = progressLabel(t.progress);
              return (
                <div key={i} className="glass-card" style={{ padding: '18px 24px' }}>
                  {/* Row 1: title + badges */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: 10, background: 'rgba(99,102,241,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 900, color: 'var(--accent-blue)', fontSize: 14
                      }}>{i + 1}</div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 15 }}>{t.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          {t.tests} test{t.tests > 1 ? 's' : ''} · {t.students} students attending
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      {/* Difficulty badge */}
                      <span style={{ background: diff.bg, color: diff.color, borderRadius: 6, padding: '3px 10px', fontSize: 12, fontWeight: 700 }}>
                        {t.difficulty}
                      </span>
                      {/* Status badge */}
                      <span className={`badge ${lbl.cls}`}>{lbl.text}</span>
                    </div>
                  </div>

                  {/* Row 2: progress bar + metrics */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 16, alignItems: 'center' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Syllabus Progress</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: progressColor(t.progress) }}>{t.progress}%</span>
                      </div>
                      <div style={{ height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${t.progress}%`, background: progressColor(t.progress), borderRadius: 6, transition: 'width 0.5s' }} />
                      </div>
                    </div>

                    <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.06)', paddingLeft: 16 }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Avg Score</div>
                      <div style={{ fontWeight: 800, fontSize: 20, color: t.avgScore >= 80 ? 'var(--accent-green)' : t.avgScore >= 70 ? 'var(--accent-blue)' : 'var(--accent-orange)' }}>
                        {t.avgScore}%
                      </div>
                    </div>

                    <div style={{ textAlign: 'center', borderLeft: '1px solid rgba(255,255,255,0.06)', paddingLeft: 16 }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Attendance</div>
                      <div style={{ fontWeight: 800, fontSize: 20, color: 'var(--accent-purple)' }}>{t.students}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live published tests section (only shows if teacher has published) */}
          {myTests.length > 0 && (
            <div style={{ marginTop: 28 }}>
              <div className="section-title" style={{ marginBottom: 14 }}>📋 Your Published Tests</div>
              <div className="glass-card" style={{ padding: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr><th>Test Title</th><th>Code</th><th>Questions</th><th>Submissions</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {myTests.map(t => {
                      const subs = submissions.filter(s => s.testId === t.id);
                      return (
                        <tr key={t.id}>
                          <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.title}</td>
                          <td><code style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>{t.code}</code></td>
                          <td>{t.questions.length}</td>
                          <td><span style={{ fontWeight: 700, color: 'var(--accent-green)' }}>{subs.length}</span></td>
                          <td><span className="badge badge-green">✅ Live</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
