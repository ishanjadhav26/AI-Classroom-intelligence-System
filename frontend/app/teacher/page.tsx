'use client';
import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import Sidebar from '@/components/Sidebar';
import { useStore, AIML_QUESTIONS_POOL, shuffleAndPick, Test, Question } from '@/lib/store';
import toast from 'react-hot-toast';
import styles from './teacher.module.css';

function generateCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits  = '23456789';
  return 'AI' + letters[Math.floor(Math.random()*letters.length)] + digits[Math.floor(Math.random()*digits.length)] + digits[Math.floor(Math.random()*digits.length)] + digits[Math.floor(Math.random()*digits.length)];
}

// ─── Static Courses & Analytics data ─────────────────────────────────────────
const MY_COURSES = [
  { id: 'ai',  name: 'Artificial Intelligence', code: 'AI-401',  students: 34, status: 'Ongoing',   color: '#6366f1', icon: '🧠' },
  { id: 'ml',  name: 'Machine Learning',        code: 'ML-402',  students: 27, status: 'Ongoing',   color: '#8b5cf6', icon: '🤖' },
  { id: 'ds',  name: 'Data Structures',         code: 'DSA-201', students: 38, status: 'Completed', color: '#06b6d4', icon: '📊' },
  { id: 'py',  name: 'Python Programming',      code: 'PY-101',  students: 45, status: 'Completed', color: '#10b981', icon: '🐍' },
];

const AI_TOPICS = [
  { name: 'Introduction to AI',        progress: 100, avgScore: 88, students: 34 },
  { name: 'Intelligent Agents',        progress: 100, avgScore: 82, students: 34 },
  { name: 'Problem Solving Methods',   progress: 95,  avgScore: 76, students: 32 },
  { name: 'Search Algorithms',         progress: 88,  avgScore: 79, students: 31 },
  { name: 'Knowledge Representation',  progress: 74,  avgScore: 71, students: 28 },
  { name: 'Machine Learning Basics',   progress: 60,  avgScore: 74, students: 26 },
  { name: 'Neural Networks',           progress: 42,  avgScore: 68, students: 22 },
  { name: 'AI Applications',           progress: 20,  avgScore: 65, students: 14 },
];

const ML_TOPICS = [
  { name: 'Supervised Learning',       progress: 100, avgScore: 85, students: 27 },
  { name: 'Unsupervised Learning',     progress: 100, avgScore: 80, students: 27 },
  { name: 'Regression & Classification', progress: 90, avgScore: 77, students: 26 },
  { name: 'Decision Trees & Forests',  progress: 78,  avgScore: 73, students: 24 },
  { name: 'SVM & Kernel Methods',      progress: 55,  avgScore: 70, students: 20 },
  { name: 'Model Evaluation',          progress: 30,  avgScore: 67, students: 15 },
];

export default function TeacherDashboard() {
  const { user } = useAuth();
  const router   = useRouter();
  const { tests, addTest } = useStore();

  if (user && user.role !== 'teacher') { router.push('/login'); return null; }

  const [activeTab,  setActiveTab]  = useState<'generate'|'courses'|'analytics'>('generate');
  const [lectureText,setLectureText]= useState('');
  const [testTitle,  setTestTitle]  = useState('');
  const [testSubject,setTestSubject]= useState('Artificial Intelligence & Machine Learning');
  const [generated,  setGenerated]  = useState<Question[]>([]);
  const [generating, setGenerating] = useState(false);
  const [pubCode,    setPubCode]    = useState('');
  const [publishing, setPublishing] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string>('ai');
  const fileRef = useRef<HTMLInputElement>(null);

  const myTests = tests.filter(t => t.createdBy === user?.name);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = () => setLectureText(reader.result as string);
      reader.readAsText(file);
      toast.success('File loaded!');
    } else {
      setLectureText(`[PDF: ${file.name}]\nAI will generate questions from this content.`);
      toast.success(`PDF "${file.name}" loaded!`);
    }
  };

  const handleGenerate = () => {
    if (!testTitle.trim())    { toast.error('Please enter a test title'); return; }
    if (!lectureText.trim())  { toast.error('Please upload or paste content'); return; }
    setGenerating(true); setPubCode('');
    setTimeout(() => {
      const picked = shuffleAndPick(AIML_QUESTIONS_POOL, 15);
      setGenerated(picked);
      setGenerating(false);
      toast.success('🤖 AI generated 40 questions. Displaying 15 randomized!');
    }, 1800);
  };

  const handleRegenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      const picked = shuffleAndPick(AIML_QUESTIONS_POOL, 15);
      setGenerated(picked);
      setGenerating(false);
      toast.success('🔀 Reshuffled! New 15 questions selected from pool of 40.');
    }, 900);
  };

  const handlePublish = () => {
    if (!generated.length) return;
    setPublishing(true);
    setTimeout(() => {
      const code = generateCode();
      const t: Test = { id: `test-${Date.now()}`, code, title: testTitle, subject: testSubject, createdBy: user?.name||'Teacher', questions: generated, createdAt: new Date(), published: true };
      addTest(t); setPubCode(code); setPublishing(false);
      toast.success(`✅ Published! Code: ${code}`);
    }, 800);
  };

  const handleReset = () => { setGenerated([]); setLectureText(''); setTestTitle(''); setPubCode(''); if (fileRef.current) fileRef.current.value = ''; };

  const topicData = selectedCourse === 'ml' ? ML_TOPICS : AI_TOPICS;

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <div className="page-title">Teacher Dashboard</div>
            <div className="page-subtitle">Welcome back, {user?.name} 👋</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['generate','courses','analytics'] as const).map(tab => (
              <button key={tab} className={`btn ${activeTab===tab?'btn-primary':'btn-secondary'} btn-sm`}
                style={{ textTransform: 'capitalize' }} onClick={() => setActiveTab(tab)}>
                {tab==='generate'?'🤖 Generate Test':tab==='courses'?'📚 My Courses':'📈 Analytics'}
              </button>
            ))}
          </div>
        </div>

        <div className="page-body">
          {/* Stats row */}
          <div className="stats-grid mb-6">
            <div className="stat-card"><div className="stat-icon blue">📝</div><div><div className="stat-value">{myTests.length}</div><div className="stat-label">Tests Published</div></div></div>
            <div className="stat-card"><div className="stat-icon purple">👥</div><div><div className="stat-value">{MY_COURSES.filter(c=>c.status==='Ongoing').reduce((a,c)=>a+c.students,0)}</div><div className="stat-label">Active Students</div></div></div>
            <div className="stat-card"><div className="stat-icon green">📚</div><div><div className="stat-value">{MY_COURSES.length}</div><div className="stat-label">Courses</div></div></div>
            <div className="stat-card"><div className="stat-icon orange">🎯</div><div><div className="stat-value">15</div><div className="stat-label">Qs/Test</div></div></div>
          </div>

          {/* ── GENERATE TAB ────────────────────────────────────────────── */}
          {activeTab === 'generate' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              {generated.length === 0 && (
                <div className="glass-card" style={{ padding: 28 }}>
                  <div className="section-title" style={{ marginBottom: 20 }}>📤 Upload Lecture / Transcript</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
                    <div className="form-group">
                      <label className="form-label">Test Title *</label>
                      <input className="form-input" placeholder="e.g. Deep Learning Mid-Term" value={testTitle} onChange={e=>setTestTitle(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Subject</label>
                      <select className="form-select" value={testSubject} onChange={e=>setTestSubject(e.target.value)}>
                        <option>Artificial Intelligence & Machine Learning</option>
                        <option>Deep Learning</option><option>Natural Language Processing</option>
                        <option>Computer Vision</option><option>Reinforcement Learning</option><option>Data Science</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-group" style={{ marginBottom: 16 }}>
                    <label className="form-label">Upload PDF or Text File</label>
                    <div onClick={() => fileRef.current?.click()} style={{ border: '2px dashed rgba(99,102,241,0.4)', borderRadius: 12, padding: 24, textAlign: 'center', cursor: 'pointer', background: 'rgba(99,102,241,0.04)' }}
                      onMouseEnter={e=>(e.currentTarget.style.borderColor='rgba(99,102,241,0.8)')} onMouseLeave={e=>(e.currentTarget.style.borderColor='rgba(99,102,241,0.4)')}>
                      <div style={{ fontSize: 36 }}>📄</div>
                      <div style={{ color: 'var(--text-secondary)', marginTop: 8, fontSize: 14 }}>Click to upload PDF or .txt lecture transcript</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 4 }}>AI generates a pool of <strong>40 questions</strong> → displays <strong>15 randomized</strong> every attempt</div>
                    </div>
                    <input ref={fileRef} type="file" accept=".pdf,.txt" style={{ display: 'none' }} onChange={handleFileChange} />
                  </div>
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', margin: '8px 0', fontSize: 13 }}>— OR —</div>
                  <div className="form-group">
                    <label className="form-label">Paste Lecture Text / Transcript</label>
                    <textarea className="form-input form-textarea" style={{ minHeight: 130, fontFamily: 'monospace', fontSize: 13 }}
                      placeholder="Paste lecture notes, slide content, or any text here..." value={lectureText} onChange={e=>setLectureText(e.target.value)} />
                  </div>
                  <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} onClick={handleGenerate} disabled={generating}>
                    {generating ? <><span className="spinner" style={{ marginRight: 8 }} />Analyzing & generating...</> : '🤖 Generate 15 AI Questions'}
                  </button>
                </div>
              )}

              {generated.length > 0 && (
                <div>
                  {/* AI info banner */}
                  <div style={{
                    background: 'linear-gradient(135deg,rgba(99,102,241,0.15),rgba(139,92,246,0.12))',
                    border: '1px solid rgba(99,102,241,0.35)', borderRadius: 12,
                    padding: '12px 20px', marginBottom: 16,
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontSize: 28 }}>🤖</span>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14 }}>
                          AI generated <span style={{ color: 'var(--accent-blue)' }}>40 questions</span>. Displaying <span style={{ color: 'var(--accent-green)' }}>15 randomized</span> questions.
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                          🔀 Questions are shuffled on every attempt — students get a unique set each time.
                        </div>
                      </div>
                    </div>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={handleRegenerate}
                      disabled={generating}
                      style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                    >
                      {generating ? <><span className="spinner" style={{ marginRight: 6 }} />Shuffling...</> : '🔀 Regenerate Questions'}
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div className="section-title">📝 Questions (15 of 40)</div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <button className="btn btn-secondary btn-sm" onClick={handleReset}>↩ Reset</button>
                      <button className="btn btn-primary btn-sm" onClick={handlePublish} disabled={publishing || !!pubCode}>
                        {publishing ? <><span className="spinner" style={{ marginRight: 6 }} />Publishing...</> : pubCode ? '✅ Published' : '🚀 Publish Test'}
                      </button>
                    </div>
                  </div>
                  {pubCode && (
                    <div style={{ background: 'linear-gradient(135deg,rgba(16,185,129,0.15),rgba(6,182,212,0.1))', border: '1px solid rgba(16,185,129,0.4)', borderRadius: 14, padding: '20px 28px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 20 }}>
                      <div style={{ fontSize: 40 }}>🎉</div>
                      <div>
                        <div style={{ color: 'var(--accent-green)', fontWeight: 700, fontSize: 16 }}>Test Published!</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 8 }}>Share this code with your students:</div>
                        <div style={{ display: 'inline-block', background: 'rgba(16,185,129,0.2)', border: '2px solid rgba(16,185,129,0.5)', borderRadius: 10, padding: '8px 24px', fontFamily: 'monospace', fontSize: 28, fontWeight: 900, letterSpacing: '0.15em', color: 'var(--accent-green)' }}>
                          {pubCode}
                        </div>
                      </div>
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {generated.map((q, i) => (
                      <div key={q.id} className="glass-card" style={{ padding: '16px 20px', borderLeft: `3px solid ${q.type==='mcq'?'var(--accent-blue)':'var(--accent-purple)'}` }}>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                          <span style={{ background: q.type==='mcq'?'rgba(99,102,241,0.2)':'rgba(168,85,247,0.2)', color: q.type==='mcq'?'var(--accent-blue)':'var(--accent-purple)', borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap', marginTop: 2 }}>
                            {q.type==='mcq'?'MCQ':'Short'} · Q{i+1}
                          </span>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: q.options?8:4, fontSize: 14 }}>{q.question}</div>
                            {q.options && (
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px 12px', marginBottom: 6 }}>
                                {q.options.map((opt,j) => (
                                  <div key={j} style={{ fontSize: 13, color: opt===q.correctAnswer?'var(--accent-green)':'var(--text-muted)', fontWeight: opt===q.correctAnswer?700:400 }}>
                                    {['A','B','C','D'][j]}. {opt} {opt===q.correctAnswer&&'✓'}
                                  </div>
                                ))}
                              </div>
                            )}
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>✅ <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>{q.correctAnswer}</span></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── MY COURSES TAB ──────────────────────────────────────────── */}
          {activeTab === 'courses' && (
            <div>
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <span style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--accent-blue)', borderRadius: 8, padding: '4px 12px', fontSize: 13, fontWeight: 700 }}>▶ Currently Teaching</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
                  {MY_COURSES.filter(c=>c.status==='Ongoing').map(c=>(
                    <div key={c.id} className="glass-card" style={{ padding: '22px 24px', borderTop: `3px solid ${c.color}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: 32, marginBottom: 8 }}>{c.icon}</div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 17 }}>{c.name}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>{c.code}</div>
                          <div style={{ display: 'flex', gap: 10 }}>
                            <span className="badge badge-green">🟢 Ongoing</span>
                            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>👥 {c.students} students</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                  <span style={{ background: 'rgba(107,114,128,0.15)', color: 'var(--text-muted)', borderRadius: 8, padding: '4px 12px', fontSize: 13, fontWeight: 700 }}>✅ Previously Taught</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 16 }}>
                  {MY_COURSES.filter(c=>c.status==='Completed').map(c=>(
                    <div key={c.id} className="glass-card" style={{ padding: '22px 24px', borderTop: `3px solid ${c.color}`, opacity: 0.8 }}>
                      <div style={{ fontSize: 32, marginBottom: 8 }}>{c.icon}</div>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 17 }}>{c.name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>{c.code}</div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <span className="badge badge-orange">✅ Completed</span>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>👥 {c.students} students</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── ANALYTICS TAB ────────────────────────────────────────────── */}
          {activeTab === 'analytics' && (
            <div>
              <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
                {['ai','ml'].map(c=>(
                  <button key={c} className={`btn ${selectedCourse===c?'btn-primary':'btn-secondary'} btn-sm`}
                    onClick={()=>setSelectedCourse(c)}>
                    {c==='ai'?'🧠 Artificial Intelligence':'🤖 Machine Learning'}
                  </button>
                ))}
              </div>

              {/* Summary */}
              <div className="stats-grid mb-6" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                <div className="stat-card"><div className="stat-icon blue">📚</div><div><div className="stat-value">{topicData.length}</div><div className="stat-label">Total Topics</div></div></div>
                <div className="stat-card"><div className="stat-icon green">✅</div><div><div className="stat-value">{topicData.filter(t=>t.progress===100).length}</div><div className="stat-label">Completed</div></div></div>
                <div className="stat-card"><div className="stat-icon orange">🎯</div><div><div className="stat-value">{Math.round(topicData.reduce((a,t)=>a+t.avgScore,0)/topicData.length)}%</div><div className="stat-label">Avg Score</div></div></div>
              </div>

              <div className="section-title" style={{ marginBottom: 14 }}>
                📋 {selectedCourse==='ai'?'Artificial Intelligence':'Machine Learning'} — Topic Performance
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {topicData.map((t,i)=>(
                  <div key={i} className="glass-card" style={{ padding: '16px 22px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                        <span style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--accent-blue)', borderRadius: 6, padding: '2px 10px', fontSize: 12, fontWeight: 700 }}>Topic {i+1}</span>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{t.name}</span>
                      </div>
                      <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>👥 {t.students} students</span>
                        <span style={{ fontWeight: 700, color: t.avgScore>=80?'var(--accent-green)':t.avgScore>=70?'var(--accent-blue)':'var(--accent-orange)', fontSize: 14 }}>
                          Avg {t.avgScore}%
                        </span>
                        <span className={`badge ${t.progress===100?'badge-green':t.progress>50?'badge-blue':'badge-orange'}`}>
                          {t.progress===100?'✅ Done':t.progress>50?'🔄 In Progress':'🔜 Starting'}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div style={{ flex: 1, height: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 6, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${t.progress}%`, background: t.progress===100?'var(--accent-green)':t.progress>50?'var(--accent-blue)':'var(--accent-orange)', borderRadius: 6, transition: 'width 0.5s' }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', minWidth: 38 }}>{t.progress}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
