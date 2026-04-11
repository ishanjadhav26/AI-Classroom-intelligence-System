'use client';
import { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import toast from 'react-hot-toast';

// ─── Static Demo Data ────────────────────────────────────────────────────────
const ATTENDANCE_CLASSES = [
  { subject: 'Artificial Intelligence', present: 31, total: 34 },
  { subject: 'Database Management',     present: 25, total: 29 },
  { subject: 'Object Oriented Prog.',   present: 38, total: 41 },
];
const ATTENDANCE_TODAY = {
  totalClasses: 6,
  totalPresent: 142,
  totalStudents: 163,
  percentage: 87,
};

const INITIAL_TEACHERS = [
  { id: 't1', name: 'Dr. Raj Sharma',    subject: 'Artificial Intelligence', tests: 7,  students: 34, joined: '12 Jan 2024', email: 'raj.sharma@college.edu',   status: 'Active', role: 'teacher' },
  { id: 't2', name: 'Prof. Neha Verma',  subject: 'Machine Learning',        tests: 5,  students: 27, joined: '3 Mar 2024',  email: 'neha.verma@college.edu',   status: 'Active', role: 'teacher' },
  { id: 't3', name: 'Dr. Amit Kulkarni', subject: 'Data Science',            tests: 9,  students: 41, joined: '19 Feb 2024', email: 'amit.kulkarni@college.edu', status: 'Active', role: 'teacher' },
];

const INITIAL_STUDENTS = [
  { id: 's1',  name: 'Arjun Mehta',      score: 91, tests: 8,  status: 'Active',   joined: '10 Jan 2024', email: 'arjun@student.edu',   role: 'student' },
  { id: 's2',  name: 'Priya Desai',      score: 84, tests: 7,  status: 'Active',   joined: '15 Jan 2024', email: 'priya@student.edu',   role: 'student' },
  { id: 's3',  name: 'Rohan Gupta',      score: 76, tests: 6,  status: 'Active',   joined: '22 Jan 2024', email: 'rohan@student.edu',   role: 'student' },
  { id: 's4',  name: 'Meera Reddy',      score: 95, tests: 10, status: 'Active',   joined: '30 Jan 2024', email: 'meera@student.edu',   role: 'student' },
  { id: 's5',  name: 'Kabeer Khan',      score: 68, tests: 5,  status: 'Active',   joined: '5 Feb 2024',  email: 'kabeer@student.edu',  role: 'student' },
  { id: 's6',  name: 'Ananya Singh',     score: 88, tests: 9,  status: 'Active',   joined: '11 Feb 2024', email: 'ananya@student.edu',  role: 'student' },
  { id: 's7',  name: 'David Okafor',     score: 72, tests: 4,  status: 'Active',   joined: '18 Feb 2024', email: 'david@student.edu',   role: 'student' },
  { id: 's8',  name: 'Maya Kapoor',      score: 81, tests: 7,  status: 'Active',   joined: '25 Feb 2024', email: 'maya@student.edu',    role: 'student' },
  { id: 's9',  name: 'Elias Thorne',     score: 63, tests: 3,  status: 'Inactive', joined: '2 Mar 2024',  email: 'elias@student.edu',   role: 'student' },
  { id: 's10', name: 'Marcus Chen',      score: 90, tests: 8,  status: 'Active',   joined: '9 Mar 2024',  email: 'marcus@student.edu',  role: 'student' },
  { id: 's11', name: 'Tanvi Joshi',      score: 78, tests: 6,  status: 'Active',   joined: '14 Mar 2024', email: 'tanvi@student.edu',   role: 'student' },
  { id: 's12', name: 'Aditya Verma',     score: 55, tests: 2,  status: 'Inactive', joined: '21 Mar 2024', email: 'aditya@student.edu',  role: 'student' },
  { id: 's13', name: 'Sana Mirza',       score: 87, tests: 8,  status: 'Active',   joined: '28 Mar 2024', email: 'sana@student.edu',    role: 'student' },
  { id: 's14', name: 'Lucas Bernadette', score: 74, tests: 5,  status: 'Active',   joined: '4 Apr 2024',  email: 'lucas@student.edu',   role: 'student' },
  { id: 's15', name: 'Ishaan Bose',      score: 66, tests: 4,  status: 'Active',   joined: '11 Apr 2024', email: 'ishaan@student.edu',  role: 'student' },
];

const COURSES = [
  { id: 'c1', name: 'Artificial Intelligence', code: 'AI-401', teacher: 'Dr. Raj Sharma',    subject: 'AI',           students: 34, status: 'Active',   startDate: '10 Jan 2024' },
  { id: 'c2', name: 'Database Management',     code: 'DBMS-301', teacher: 'Prof. Neha Verma',  subject: 'DBMS',         students: 29, status: 'Active',   startDate: '15 Jan 2024' },
  { id: 'c3', name: 'Object Oriented Prog.',   code: 'OOP-201',  teacher: 'Dr. Amit Kulkarni', subject: 'OOPS',         students: 41, status: 'Active',   startDate: '20 Jan 2024' },
  { id: 'c4', name: 'Internet of Things',      code: 'IOT-302',  teacher: 'Prof. Neha Verma',  subject: 'IOT',          students: 23, status: 'Active',   startDate: '1 Feb 2024'  },
];

type UserEntry = typeof INITIAL_TEACHERS[0] | typeof INITIAL_STUDENTS[0];

export default function AdminDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'courses'>('overview');
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [search, setSearch] = useState('');
  const [detailUser, setDetailUser] = useState<any>(null);
  const [courses, setCourses] = useState(COURSES);

  if (user && user.role !== 'admin') { router.push('/login'); return null; }

  const activeStudents = students.filter(s => s.status === 'Active').length;
  const avgScore = Math.round(students.reduce((a, s) => a + s.score, 0) / students.length);

  // Top 12 students with rank, year, branch
  const TOP_STUDENTS_DETAIL = [
    { id: 's4',  name: 'Meera Reddy',      score: 95, rank: 1,  year: 'BE',  branch: 'AIML' },
    { id: 's1',  name: 'Arjun Mehta',      score: 91, rank: 2,  year: 'TE',  branch: 'AIML' },
    { id: 's10', name: 'Marcus Chen',      score: 90, rank: 3,  year: 'BE',  branch: 'CS'   },
    { id: 's6',  name: 'Ananya Singh',     score: 88, rank: 4,  year: 'TE',  branch: 'IT'   },
    { id: 's13', name: 'Sana Mirza',       score: 87, rank: 5,  year: 'BE',  branch: 'AIML' },
    { id: 's2',  name: 'Priya Desai',      score: 84, rank: 6,  year: 'SE',  branch: 'CS'   },
    { id: 's8',  name: 'Maya Kapoor',      score: 81, rank: 7,  year: 'TE',  branch: 'IT'   },
    { id: 's11', name: 'Tanvi Joshi',      score: 78, rank: 8,  year: 'SE',  branch: 'AIML' },
    { id: 's3',  name: 'Rohan Gupta',      score: 76, rank: 9,  year: 'BE',  branch: 'CS'   },
    { id: 's14', name: 'Lucas Bernadette', score: 74, rank: 10, year: 'TE',  branch: 'IT'   },
    { id: 's7',  name: 'David Okafor',     score: 72, rank: 11, year: 'SE',  branch: 'CS'   },
    { id: 's15', name: 'Ishaan Bose',      score: 66, rank: 12, year: 'SE',  branch: 'AIML' },
  ];

  const removeTeacher = (id: string) => {
    setTeachers(prev => prev.filter(t => t.id !== id));
    toast.success('Teacher removed');
  };
  const removeStudent = (id: string) => {
    setStudents(prev => prev.filter(s => s.id !== id));
    toast.success('Student removed');
  };
  const toggleStudentStatus = (id: string) => {
    setStudents(prev => prev.map(s => s.id === id ? { ...s, status: s.status === 'Active' ? 'Inactive' : 'Active' } : s));
    toast.success('Status updated');
  };

  const filteredStudents = students.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));
  const filteredTeachers = teachers.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  const avatarGrad = (i: number) => {
    const grads = [
      'linear-gradient(135deg,#6366f1,#8b5cf6)',
      'linear-gradient(135deg,#06b6d4,#3b82f6)',
      'linear-gradient(135deg,#10b981,#06b6d4)',
      'linear-gradient(135deg,#f59e0b,#ef4444)',
      'linear-gradient(135deg,#8b5cf6,#ec4899)',
    ];
    return grads[i % grads.length];
  };

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <div className="page-title">Admin Panel</div>
            <div className="page-subtitle">System management & oversight 👑</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['overview', 'users', 'courses'] as const).map(tab => (
              <button key={tab} className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                style={{ textTransform: 'capitalize' }} onClick={() => { setActiveTab(tab); setSearch(''); }}>
                {tab === 'overview' ? '📊' : tab === 'users' ? '👥' : '📚'} {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="page-body">

          {/* ── OVERVIEW ─────────────────────────────────────────────────────── */}
          {activeTab === 'overview' && (<>
            <div className="stats-grid mb-6">
              {[
                { icon: '👥', val: students.length + teachers.length + 1, label: 'Total Users',             cls: 'blue'   },
                { icon: '👨‍🎓', val: students.length,                         label: 'Students',               cls: 'green'  },
                { icon: '👨‍🏫', val: teachers.length,                          label: 'Teachers',               cls: 'purple' },
                { icon: '📚', val: courses.length,                           label: 'Active Courses',         cls: 'orange' },
                { icon: '✅', val: activeStudents,                           label: 'Active Students',        cls: 'cyan'   },
                { icon: '📝', val: 128,                                      label: 'Monthly Tests Conducted', cls: 'green'  },
              ].map(s => (
                <div key={s.label} className="stat-card">
                  <div className={`stat-icon ${s.cls}`}>{s.icon}</div>
                  <div><div className="stat-value">{s.val}</div><div className="stat-label">{s.label}</div></div>
                </div>
              ))}
            </div>

            <div className="grid-2">
              {/* Attendance Overview */}
              <div className="glass-card" style={{ padding: 24 }}>
                <div className="section-title" style={{ marginBottom: 18 }}>📅 Attendance Overview — Today</div>
                {/* Summary row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 20 }}>
                  {[
                    { icon: '🏫', val: ATTENDANCE_TODAY.totalClasses, label: 'Classes Today' },
                    { icon: '👥', val: ATTENDANCE_TODAY.totalPresent, label: 'Students Present' },
                    { icon: '📊', val: `${ATTENDANCE_TODAY.percentage}%`, label: 'Attendance Rate' },
                  ].map(m => (
                    <div key={m.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '12px 14px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div style={{ fontSize: 20, marginBottom: 4 }}>{m.icon}</div>
                      <div style={{ fontWeight: 900, fontSize: 20, color: 'var(--text-primary)' }}>{m.val}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{m.label}</div>
                    </div>
                  ))}
                </div>
                {/* Class-wise attendance */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {ATTENDANCE_CLASSES.map((c, i) => {
                    const pct = Math.round((c.present / c.total) * 100);
                    return (
                      <div key={i} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: '10px 14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 13 }}>{c.subject}</span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: pct >= 80 ? 'var(--accent-green)' : 'var(--accent-orange)' }}>{c.present}/{c.total} &nbsp;({pct}%)</span>
                        </div>
                        <div style={{ height: 5, background: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: pct >= 80 ? 'var(--accent-green)' : 'var(--accent-orange)', borderRadius: 4 }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Top Students - 12 with rank, year, branch */}
              <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ padding: '18px 22px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="section-title">🏆 Top Students</div>
                </div>
                <div style={{ maxHeight: 340, overflowY: 'auto' }}>
                  {TOP_STUDENTS_DETAIL.map((s, i) => (
                    <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderBottom: i < 11 ? '1px solid rgba(255,255,255,0.04)' : 'none' }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: avatarGrad(i), color: 'white', fontWeight: 900, fontSize: 11, flexShrink: 0 }}>
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${s.rank}`}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 13 }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.year} · {s.branch}</div>
                      </div>
                      <div style={{ fontWeight: 900, fontSize: 15, color: s.score >= 85 ? 'var(--accent-green)' : s.score >= 70 ? 'var(--accent-blue)' : 'var(--accent-orange)' }}>{s.score}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Platform stats */}
            <div className="glass-card" style={{ padding: 24, marginTop: 20 }}>
              <div className="section-title" style={{ marginBottom: 12 }}>⚙️ Platform Stats</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
                {[
                  { label: 'Avg Student Score', value: `${avgScore}%`, icon: '🎯' },
                  { label: 'Total Tests',        value: teachers.reduce((a,t) => a + t.tests, 0), icon: '📋' },
                  { label: 'Active Enrollments', value: activeStudents * 3, icon: '🔗' },
                  { label: 'AI Questions',       value: '315', icon: '🤖' },
                ].map(stat => (
                  <div key={stat.label} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 16, border: '1px solid rgba(255,255,255,0.06)', textAlign: 'center' }}>
                    <div style={{ fontSize: 24, marginBottom: 6 }}>{stat.icon}</div>
                    <div style={{ fontWeight: 800, fontSize: 22, color: 'var(--text-primary)' }}>{stat.value}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </>)}

          {/* ── USERS TAB ─────────────────────────────────────────────────────── */}
          {activeTab === 'users' && (<>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div className="section-title">👥 Manage Users ({teachers.length + students.length})</div>
              <input className="form-input" style={{ maxWidth: 240, fontSize: 13, padding: '8px 14px' }}
                placeholder="🔍 Search by name..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            {/* Teachers Section */}
            <div style={{ marginBottom: 32 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ background: 'rgba(168,85,247,0.15)', color: 'var(--accent-purple)', borderRadius: 8, padding: '4px 12px', fontSize: 13, fontWeight: 700 }}>
                  👨‍🏫 Teachers ({filteredTeachers.length})
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredTeachers.map((t, i) => (
                  <div key={t.id} className="glass-card" style={{ padding: '16px 22px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                        <div style={{ width: 46, height: 46, borderRadius: '50%', background: avatarGrad(i), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 18, color: 'white' }}>
                          {t.name.split(' ').slice(-1)[0][0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 15 }}>{t.name}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{t.email}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{t.subject} · Joined {t.joined}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <span className="badge badge-purple" style={{ fontSize: 11 }}>👨‍🏫 Teacher</span>
                        <span className="badge badge-green" style={{ fontSize: 11 }}>✅ Active</span>
                        <button className="btn btn-secondary btn-sm" onClick={() => setDetailUser(t)}>👁 Details</button>
                        <button className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}
                          onClick={() => removeTeacher(t.id)}>🗑 Remove</button>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredTeachers.length === 0 && <div style={{ color: 'var(--text-muted)', padding: '20px 0' }}>No teachers found.</div>}
              </div>
            </div>

            {/* Students Section */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--accent-blue)', borderRadius: 8, padding: '4px 12px', fontSize: 13, fontWeight: 700 }}>
                  👨‍🎓 Students ({filteredStudents.length})
                </span>
              </div>
              <div className="table-wrapper glass-card" style={{ padding: 0 }}>
                <table className="data-table">
                  <thead>
                    <tr><th>#</th><th>Name</th><th>Email</th><th>Avg Score</th><th>Tests</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map((s, i) => (
                      <tr key={s.id}>
                        <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{i+1}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: avatarGrad(i), display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13, color: 'white' }}>
                              {s.name[0]}
                            </div>
                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</span>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{s.email}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 50, height: 5, background: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden' }}>
                              <div style={{ height: '100%', width: `${s.score}%`, background: s.score >= 85 ? 'var(--accent-green)' : s.score >= 70 ? 'var(--accent-blue)' : 'var(--accent-orange)', borderRadius: 4 }} />
                            </div>
                            <span style={{ fontWeight: 700, color: s.score >= 85 ? 'var(--accent-green)' : s.score >= 70 ? 'var(--accent-blue)' : 'var(--accent-orange)', fontSize: 13 }}>{s.score}%</span>
                          </div>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{s.tests}</td>
                        <td>
                          <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }} onClick={() => toggleStudentStatus(s.id)}>
                            <span className={`badge ${s.status === 'Active' ? 'badge-green' : 'badge-orange'}`}>{s.status}</span>
                          </button>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{s.joined}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => setDetailUser(s)}>👁</button>
                            <button className="btn btn-sm" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}
                              onClick={() => removeStudent(s.id)}>🗑</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>)}

          {/* ── COURSES TAB ────────────────────────────────────────────────────── */}
          {activeTab === 'courses' && (<>
            <div className="section-title" style={{ marginBottom: 16 }}>📚 All Courses ({courses.length})</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
              {courses.map((c, i) => (
                <div key={c.id} className="glass-card" style={{ padding: '22px 24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <div style={{ width: 48, height: 48, borderRadius: 12, background: avatarGrad(i), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                        {['🧠','🗄️','🔷','📡'][i]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 16 }}>{c.name}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{c.code}</div>
                      </div>
                    </div>
                    <span className="badge badge-green">✅ {c.status}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Assigned Teacher</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 13 }}>{c.teacher}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Enrolled Students</div>
                      <div style={{ fontWeight: 700, color: 'var(--accent-blue)', fontSize: 20 }}>{c.students}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Subject</div>
                      <div style={{ fontWeight: 600, color: 'var(--accent-purple)', fontSize: 13 }}>{c.subject}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 8, padding: '10px 14px' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Started</div>
                      <div style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>{c.startDate}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>)}

        </div>
      </div>

      {/* Detail Modal */}
      {detailUser && (
        <div className="modal-overlay" onClick={() => setDetailUser(null)}>
          <div className="modal" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
            <div className="modal-title">👤 User Details</div>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 20 }}>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent-blue),var(--accent-purple))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 24, color: 'white' }}>
                {detailUser.name[0]}
              </div>
              <div>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: 18 }}>{detailUser.name}</div>
                <div style={{ color: 'var(--text-muted)' }}>{detailUser.email}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                ['Role', detailUser.role],
                ['Status', detailUser.status || 'Active'],
                ['Joined', detailUser.joined],
                ['Subject', detailUser.subject || 'N/A'],
                ['Tests', detailUser.tests || 0],
                ['Avg Score', detailUser.score ? `${detailUser.score}%` : 'N/A'],
              ].map(([k,v]) => (
                <div key={k} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '12px 16px' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{k}</div>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{v}</div>
                </div>
              ))}
            </div>
            <div className="modal-actions" style={{ marginTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setDetailUser(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
