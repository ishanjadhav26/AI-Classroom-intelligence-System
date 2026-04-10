'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

const CLASSES = [
  { id: 1,  subject: 'Artificial Intelligence', topic: 'Introduction to AI & History',        date: '10 Mar 2024', time: '10:00 AM', duration: 60,  teacher: 'Dr. Raj Sharma',    status: 'Attended', icon: '🧠', color: '#6366f1' },
  { id: 2,  subject: 'Machine Learning',        topic: 'Supervised Learning Overview',        date: '12 Mar 2024', time: '11:00 AM', duration: 75,  teacher: 'Prof. Neha Verma',  status: 'Attended', icon: '🤖', color: '#8b5cf6' },
  { id: 3,  subject: 'Artificial Intelligence', topic: 'Problem Solving & Search Methods',    date: '14 Mar 2024', time: '10:00 AM', duration: 60,  teacher: 'Dr. Raj Sharma',    status: 'Attended', icon: '🧠', color: '#6366f1' },
  { id: 4,  subject: 'Data Structures',         topic: 'Graph Traversal — BFS & DFS',         date: '16 Mar 2024', time: '2:00 PM',  duration: 90,  teacher: 'Dr. Amit Kulkarni', status: 'Attended', icon: '📊', color: '#06b6d4' },
  { id: 5,  subject: 'Machine Learning',        topic: 'Decision Trees & Classification',     date: '19 Mar 2024', time: '11:00 AM', duration: 75,  teacher: 'Prof. Neha Verma',  status: 'Attended', icon: '🤖', color: '#8b5cf6' },
  { id: 6,  subject: 'Python Programming',      topic: 'OOP — Classes & Inheritance',         date: '21 Mar 2024', time: '3:00 PM',  duration: 60,  teacher: 'Dr. Amit Kulkarni', status: 'Attended', icon: '🐍', color: '#10b981' },
  { id: 7,  subject: 'Artificial Intelligence', topic: 'Knowledge Representation & Logic',    date: '25 Mar 2024', time: '10:00 AM', duration: 60,  teacher: 'Dr. Raj Sharma',    status: 'Attended', icon: '🧠', color: '#6366f1' },
  { id: 8,  subject: 'Data Structures',         topic: 'Dynamic Programming Fundamentals',    date: '28 Mar 2024', time: '2:00 PM',  duration: 90,  teacher: 'Dr. Amit Kulkarni', status: 'Attended', icon: '📊', color: '#06b6d4' },
  { id: 9,  subject: 'Machine Learning',        topic: 'Neural Network Basics',               date: '1 Apr 2024',  time: '11:00 AM', duration: 75,  teacher: 'Prof. Neha Verma',  status: 'Attended', icon: '🤖', color: '#8b5cf6' },
  { id: 10, subject: 'Artificial Intelligence', topic: 'Neural Networks & Deep Learning',     date: '9 Apr 2024',  time: '10:00 AM', duration: 60,  teacher: 'Dr. Raj Sharma',    status: 'Upcoming', icon: '🧠', color: '#f59e0b' },
];

const SUBJECTS = ['All', 'Artificial Intelligence', 'Machine Learning', 'Data Structures', 'Python Programming'];

export default function MyClasses() {
  const { user } = useAuth();
  const router   = useRouter();

  useEffect(() => {
    if (user && user.role !== 'student') router.push('/login');
  }, [user]);

  const [filter, setFilter] = useState('All');

  const visible = filter === 'All' ? CLASSES : CLASSES.filter(c => c.subject === filter);
  const attended = CLASSES.filter(c => c.status === 'Attended').length;
  const upcoming = CLASSES.filter(c => c.status === 'Upcoming').length;
  const totalMins = CLASSES.filter(c => c.status === 'Attended').reduce((a, c) => a + c.duration, 0);

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <div className="page-title">My Classes</div>
            <div className="page-subtitle">Your full class attendance history</div>
          </div>
        </div>

        <div className="page-body">
          {/* Stats */}
          <div className="stats-grid mb-6">
            <div className="stat-card"><div className="stat-icon blue">📚</div><div><div className="stat-value">{CLASSES.length}</div><div className="stat-label">Total Classes</div></div></div>
            <div className="stat-card"><div className="stat-icon green">✅</div><div><div className="stat-value">{attended}</div><div className="stat-label">Attended</div></div></div>
            <div className="stat-card"><div className="stat-icon orange">🔜</div><div><div className="stat-value">{upcoming}</div><div className="stat-label">Upcoming</div></div></div>
            <div className="stat-card"><div className="stat-icon purple">⏱️</div><div><div className="stat-value">{Math.round(totalMins/60)}h {totalMins%60}m</div><div className="stat-label">Hours Studied</div></div></div>
          </div>

          {/* Subject filter */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            {SUBJECTS.map(s => (
              <button key={s}
                className={`btn ${filter === s ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                style={{ fontSize: 13 }}
                onClick={() => setFilter(s)}>
                {s === 'All' ? '🗂️ All' : s}
              </button>
            ))}
          </div>

          {/* Class List */}
          <div className="section-title" style={{ marginBottom: 14 }}>
            📋 Showing {visible.length} class{visible.length !== 1 ? 'es' : ''}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {visible.map(c => (
              <div key={c.id} className="glass-card" style={{
                padding: '16px 22px',
                borderLeft: `4px solid ${c.color}`,
                opacity: c.status === 'Upcoming' ? 1 : 0.92,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {/* Left */}
                  <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                    <div style={{ fontSize: 32 }}>{c.icon}</div>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 15 }}>{c.subject}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>{c.topic}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 5 }}>
                        👨‍🏫 {c.teacher}
                      </div>
                    </div>
                  </div>

                  {/* Right */}
                  <div style={{ display: 'flex', gap: 20, alignItems: 'center', textAlign: 'right' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>📅 {c.date}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 3 }}>
                        ⏰ {c.time} &nbsp;·&nbsp; ⏱️ {c.duration} mins
                      </div>
                    </div>
                    <span className={`badge ${c.status === 'Attended' ? 'badge-green' : 'badge-blue'}`}>
                      {c.status === 'Attended' ? '✅ Attended' : '🔜 Upcoming'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {visible.length === 0 && (
              <div className="empty-state glass-card">
                <div className="empty-state-icon">📭</div>
                <div className="empty-state-title">No classes for this subject</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
