'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useStore, Question, AIML_QUESTIONS } from '@/lib/store';
import toast from 'react-hot-toast';

type Phase = 'dashboard' | 'taking' | 'result';

interface Result {
  score: number; total: number; accuracy: number; timeTaken: number;
  answers: Record<number, string>; testTitle: string;
}

// ─── Static Data ──────────────────────────────────────────────────────────────
const MY_CLASSES = [
  { id: 1, subject: 'Artificial Intelligence', topic: 'Search Algorithms', date: '12 Mar 2024', time: '10:00 AM', duration: 60,  status: 'Attended', icon: '🧠', color: '#6366f1' },
  { id: 2, subject: 'Machine Learning',        topic: 'Supervised Learning', date: '14 Mar 2024', time: '11:00 AM', duration: 75,  status: 'Attended', icon: '🤖', color: '#8b5cf6' },
  { id: 3, subject: 'Artificial Intelligence', topic: 'Knowledge Repr.', date: '18 Mar 2024', time: '10:00 AM', duration: 60,  status: 'Attended', icon: '🧠', color: '#6366f1' },
  { id: 4, subject: 'Data Structures',         topic: 'Graphs & Trees', date: '20 Mar 2024', time: '2:00 PM',  duration: 90,  status: 'Attended', icon: '📊', color: '#06b6d4' },
  { id: 5, subject: 'Machine Learning',        topic: 'Neural Networks', date: '22 Mar 2024', time: '11:00 AM', duration: 75,  status: 'Attended', icon: '🤖', color: '#8b5cf6' },
  { id: 6, subject: 'Python Programming',      topic: 'OOPs & Modules', date: '25 Mar 2024', time: '3:00 PM',  duration: 60,  status: 'Attended', icon: '🐍', color: '#10b981' },
  { id: 7, subject: 'Artificial Intelligence', topic: 'Neural Networks', date: '28 Mar 2024', time: '10:00 AM', duration: 60,  status: 'Attended', icon: '🧠', color: '#6366f1' },
  { id: 8, subject: 'Data Structures',         topic: 'Dynamic Prog.', date: '2 Apr 2024',  time: '2:00 PM',  duration: 90,  status: 'Upcoming', icon: '📊', color: '#f59e0b' },
];

const PAST_RESULTS = [
  { id: 1, name: 'AI Foundations Test',     code: 'AI1234', score: 13, total: 15, accuracy: 87, timeTaken: '14m 32s', label: 'Excellent', date: '15 Mar 2024' },
  { id: 2, name: 'ML Basics Assessment',    code: 'ML5678', score: 11, total: 15, accuracy: 73, timeTaken: '18m 05s', label: 'Good',      date: '17 Mar 2024' },
  { id: 3, name: 'Search Algorithms Quiz',  code: 'AI9012', score: 9,  total: 15, accuracy: 60, timeTaken: '22m 14s', label: 'Average',   date: '20 Mar 2024' },
  { id: 4, name: 'Neural Networks Test',    code: 'NN3456', score: 14, total: 15, accuracy: 93, timeTaken: '11m 48s', label: 'Excellent', date: '23 Mar 2024' },
  { id: 5, name: 'Data Structures Quiz',    code: 'DS7890', score: 10, total: 15, accuracy: 67, timeTaken: '19m 22s', label: 'Good',      date: '26 Mar 2024' },
  { id: 6, name: 'Python OOP Assessment',   code: 'PY2345', score: 12, total: 15, accuracy: 80, timeTaken: '15m 50s', label: 'Good',      date: '29 Mar 2024' },
  { id: 7, name: 'Knowledge Repr. Quiz',    code: 'AI6789', score: 8,  total: 15, accuracy: 53, timeTaken: '24m 00s', label: 'Average',   date: '2 Apr 2024'  },
];

function getFeedback(acc: number) {
  if (acc >= 85) return { label: '🏆 Excellent!', color: '#10b981', msg: 'Outstanding! You have a strong grasp of AI/ML concepts.' };
  if (acc >= 65) return { label: '👍 Good',       color: '#f59e0b', msg: 'Good effort! Review the concepts you missed.' };
  return           { label: '📚 Needs Improvement', color: '#ef4444', msg: 'Keep studying! Focus on the fundamentals.' };
}

function formatTime(sec: number) {
  const m = Math.floor(sec/60); const s = sec%60;
  return `${m}m ${s.toString().padStart(2,'0')}s`;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const { tests, submissions, addSubmission, getTestByCode } = useStore();

  const [activeTab, setActiveTab] = useState<'dashboard'|'classes'|'join'|'results'>('dashboard');
  const [phase, setPhase] = useState<Phase>('dashboard');
  const [testCode, setTestCode]     = useState('');
  const [joining, setJoining]       = useState(false);
  const [activeTest, setActiveTest] = useState<any>(null);
  const [answers, setAnswers]       = useState<Record<number,string>>({});
  const [result, setResult]         = useState<Result|null>(null);
  const [elapsed, setElapsed]       = useState(0);
  const [currentQ, setCurrentQ]     = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval>|null>(null);
  const [meetLink, setMeetLink] = useState('');

  useEffect(() => {
    if (user && user.role !== 'student') router.push('/login');
  }, [user]);

  useEffect(() => {
    if (phase==='taking') { setElapsed(0); timerRef.current = setInterval(()=>setElapsed(e=>e+1),1000); }
    else { if(timerRef.current) clearInterval(timerRef.current); }
    return () => { if(timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  const mySubmissions = submissions.filter(s => s.studentName === user?.name);
  const allResults = [...PAST_RESULTS, ...mySubmissions.map((s,i) => ({
    id: 100+i, name: s.testCode+' Test', code: s.testCode, score: s.score, total: 15,
    accuracy: s.accuracy, timeTaken: formatTime(s.timeTaken), label: s.accuracy>=85?'Excellent':s.accuracy>=65?'Good':'Average', date: s.submittedAt.toLocaleDateString()
  }))];
  const avgAcc = allResults.length ? Math.round(allResults.reduce((a,r)=>a+r.accuracy,0)/allResults.length) : 0;

  const handleJoin = () => {
    if (!testCode.trim()) { toast.error('Enter a test code'); return; }
    setJoining(true);
    setTimeout(() => {
      const found = getTestByCode(testCode.trim());
      const t = found || { id:'fallback', code:testCode.toUpperCase(), title:'AI & Machine Learning Assessment', questions:AIML_QUESTIONS, createdAt:new Date(), published:true };
      if (!found) toast('Demo test loaded!', { icon: '🎓' }); else toast.success(`Joined: ${t.title}`);
      setActiveTest(t); setAnswers({}); setCurrentQ(0); setPhase('taking'); setJoining(false);
    }, 800);
  };

  const handleAnswer = (id: number, val: string) => setAnswers(p=>({...p,[id]:val}));

  const handleSubmit = () => {
    if (!activeTest) return;
    const qs = activeTest.questions;
    const answered = Object.keys(answers).length;
    if (answered < qs.length) toast(`Submitting with ${qs.length-answered} unanswered`, { icon: '⚠️' });
    if (timerRef.current) clearInterval(timerRef.current);
    let score = 0;
    qs.forEach((q: Question) => {
      const std = (answers[q.id]||'').trim().toLowerCase();
      const cor = q.correctAnswer.trim().toLowerCase();
      if (q.type==='mcq') { if(std===cor) score++; }
      else { const kws=cor.split(' ').filter((w:string)=>w.length>4); if(kws.filter((kw:string)=>std.includes(kw)).length>=Math.ceil(kws.length*0.3)) score++; }
    });
    const accuracy = Math.round((score/qs.length)*100);
    addSubmission({ testId:activeTest.id, testCode:activeTest.code, studentName:user?.name||'Student', answers, score, accuracy, timeTaken:elapsed, submittedAt:new Date() });
    setResult({ score, total:qs.length, accuracy, timeTaken:elapsed, answers, testTitle:activeTest.title });
    setPhase('result');
  };

  const qs = activeTest?.questions || [];
  const answeredCount = Object.keys(answers).length;

  // ─── RESULT SCREEN ──────────────────────────────────────────────────
  if (phase === 'result' && result) {
    const fb = getFeedback(result.accuracy);
    return (
      <div className="dashboard-wrapper"><Sidebar />
        <div className="main-content animate-fade">
          <div className="page-body" style={{ maxWidth: 720, margin: '0 auto' }}>
            <div className="glass-card" style={{ padding: 40, textAlign: 'center', marginBottom: 24, border:`2px solid ${fb.color}44`, background:`linear-gradient(135deg,${fb.color}11,transparent)` }}>
              <div style={{ fontSize: 72, marginBottom: 8 }}>{result.accuracy>=85?'🏆':result.accuracy>=65?'🎯':'📚'}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: fb.color, marginBottom: 4 }}>{fb.label}</div>
              <div style={{ fontSize: 56, fontWeight: 900, color:'var(--text-primary)', lineHeight:1 }}>
                {result.score} <span style={{ fontSize:28, color:'var(--text-muted)' }}>/ {result.total}</span>
              </div>
              <div style={{ color:'var(--text-secondary)', marginTop: 8, fontSize: 15 }}>{result.testTitle}</div>
              <p style={{ color:'var(--text-muted)', marginTop: 12, maxWidth: 480, margin:'12px auto 0' }}>{fb.msg}</p>
            </div>
            <div className="stats-grid mb-6" style={{ gridTemplateColumns:'repeat(3,1fr)' }}>
              <div className="stat-card"><div className="stat-icon green">🎯</div><div><div className="stat-value">{result.accuracy}%</div><div className="stat-label">Accuracy</div></div></div>
              <div className="stat-card"><div className="stat-icon blue">✅</div><div><div className="stat-value">{result.score}/{result.total}</div><div className="stat-label">Score</div></div></div>
              <div className="stat-card"><div className="stat-icon purple">⏱️</div><div><div className="stat-value">{formatTime(result.timeTaken)}</div><div className="stat-label">Time</div></div></div>
            </div>
            <div className="section-title" style={{ marginBottom: 14 }}>📋 Answer Review</div>
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:24 }}>
              {qs.map((q: Question, i: number) => {
                const std=(result.answers[q.id]||'').trim();
                const isOk=q.type==='mcq'?std.toLowerCase()===q.correctAnswer.toLowerCase():(()=>{const kws=q.correctAnswer.split(' ').filter((w:string)=>w.length>4);return kws.filter((kw:string)=>std.toLowerCase().includes(kw)).length>=Math.ceil(kws.length*0.3);})();
                return (
                  <div key={q.id} className="glass-card" style={{ padding:'12px 16px', borderLeft:`3px solid ${isOk?'#10b981':'#ef4444'}` }}>
                    <div style={{ display:'flex', gap:10 }}>
                      <span style={{ fontSize:16 }}>{isOk?'✅':'❌'}</span>
                      <div><div style={{ fontWeight:600, color:'var(--text-primary)', fontSize:13 }}>Q{i+1}. {q.question}</div>
                        <div style={{ fontSize:12, color:'var(--text-muted)' }}>Your: <span style={{ color:isOk?'#10b981':'#ef4444', fontWeight:600 }}>{std||'(no answer)'}</span></div>
                        {!isOk&&<div style={{ fontSize:12, color:'var(--text-muted)' }}>Correct: <span style={{ color:'#10b981', fontWeight:600 }}>{q.correctAnswer}</span></div>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ display:'flex', gap:12, justifyContent:'center' }}>
              <button className="btn btn-secondary" onClick={()=>{setPhase('dashboard');setActiveTest(null);setTestCode('');setResult(null);}}>⬅ Dashboard</button>
              <button className="btn btn-primary" onClick={()=>{setAnswers({});setCurrentQ(0);setPhase('taking');setResult(null);}}>🔄 Retry</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── TEST TAKING SCREEN ─────────────────────────────────────────────
  if (phase === 'taking' && activeTest) {
    const q = qs[currentQ];
    const progress = Math.round(((currentQ+1)/qs.length)*100);
    return (
      <div className="dashboard-wrapper"><Sidebar />
        <div className="main-content animate-fade">
          <div className="page-header">
            <div><div className="page-title">{activeTest.title}</div><div className="page-subtitle">Q{currentQ+1}/{qs.length} · ⏱️ {formatTime(elapsed)}</div></div>
            <div style={{ display:'flex', gap:10, alignItems:'center' }}>
              <span style={{ color:'var(--text-muted)', fontSize:13 }}>{answeredCount}/{qs.length} answered</span>
              <button className="btn btn-danger btn-sm" onClick={handleSubmit}>Submit Test</button>
            </div>
          </div>
          <div style={{ height:6, background:'rgba(255,255,255,0.08)', borderRadius:4, marginBottom:24 }}>
            <div style={{ height:'100%', width:`${progress}%`, background:'var(--accent-blue)', borderRadius:4, transition:'width 0.3s' }} />
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 270px', gap:20 }}>
            <div className="glass-card" style={{ padding:28 }}>
              <div style={{ display:'flex', gap:10, marginBottom:16, alignItems:'center' }}>
                <span style={{ background:q.type==='mcq'?'rgba(99,102,241,0.2)':'rgba(168,85,247,0.2)', color:q.type==='mcq'?'var(--accent-blue)':'var(--accent-purple)', borderRadius:6, padding:'3px 10px', fontSize:12, fontWeight:700 }}>
                  {q.type==='mcq'?'📝 Multiple Choice':'✍️ Short Answer'}
                </span>
              </div>
              <div style={{ fontSize:17, fontWeight:600, color:'var(--text-primary)', marginBottom:24, lineHeight:1.6 }}>{q.question}</div>
              {q.type==='mcq'&&q.options&&(
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {q.options.map((opt:string,j:number)=>{
                    const sel=answers[q.id]===opt;
                    return (
                      <div key={j} onClick={()=>handleAnswer(q.id,opt)}
                        style={{ padding:'12px 18px', borderRadius:10, border:`2px solid ${sel?'var(--accent-blue)':'rgba(255,255,255,0.08)'}`, background:sel?'rgba(99,102,241,0.15)':'rgba(255,255,255,0.03)', cursor:'pointer', display:'flex', gap:12, alignItems:'center', color:sel?'var(--accent-blue)':'var(--text-primary)', fontWeight:sel?600:400 }}>
                        <span style={{ minWidth:28, height:28, borderRadius:8, background:sel?'var(--accent-blue)':'rgba(255,255,255,0.08)', color:sel?'white':'var(--text-muted)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:13 }}>
                          {['A','B','C','D'][j]}
                        </span>{opt}
                      </div>
                    );
                  })}
                </div>
              )}
              {q.type==='short'&&(
                <textarea className="form-input form-textarea" style={{ minHeight:110, fontSize:14 }}
                  placeholder="Type your answer here..." value={answers[q.id]||''} onChange={e=>handleAnswer(q.id,e.target.value)} />
              )}
              <div style={{ display:'flex', justifyContent:'space-between', marginTop:24 }}>
                <button className="btn btn-secondary btn-sm" disabled={currentQ===0} onClick={()=>setCurrentQ(p=>p-1)}>← Prev</button>
                {currentQ<qs.length-1
                  ? <button className="btn btn-primary btn-sm" onClick={()=>setCurrentQ(p=>p+1)}>Next →</button>
                  : <button className="btn btn-primary btn-sm" onClick={handleSubmit}>Submit 🚀</button>
                }
              </div>
            </div>
            <div className="glass-card" style={{ padding:18, height:'fit-content', position:'sticky', top:20 }}>
              <div style={{ fontWeight:700, color:'var(--text-primary)', marginBottom:12, fontSize:14 }}>Navigator</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:5, marginBottom:14 }}>
                {qs.map((_:any,i:number)=>{
                  const ans=!!answers[qs[i].id]; const cur=i===currentQ;
                  return <button key={i} onClick={()=>setCurrentQ(i)} style={{ aspectRatio:'1', borderRadius:7, border:'none', fontWeight:700, fontSize:11, cursor:'pointer', background:cur?'var(--accent-blue)':ans?'rgba(16,185,129,0.3)':'rgba(255,255,255,0.06)', color:cur?'white':ans?'#10b981':'var(--text-muted)', outline:cur?'2px solid var(--accent-blue)':'none', outlineOffset:2 }}>{i+1}</button>;
                })}
              </div>
              <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:14 }}>
                <div>🟢 Answered: {answeredCount}</div><div>⬜ Left: {qs.length-answeredCount}</div>
              </div>
              <button className="btn btn-danger btn-sm" style={{ width:'100%', justifyContent:'center' }} onClick={handleSubmit}>🚀 Submit</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── MAIN DASHBOARD ─────────────────────────────────────────────────
  const labelColor = (l: string) => l==='Excellent'?'badge-green':l==='Good'?'badge-blue':'badge-orange';

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div><div className="page-title">Student Dashboard</div><div className="page-subtitle">Welcome, {user?.name} 👋</div></div>
          <div style={{ display:'flex', gap:8 }}>
            {(['dashboard','classes','join','results'] as const).map(t=>(
              <button key={t} className={`btn ${activeTab===t?'btn-primary':'btn-secondary'} btn-sm`}
                style={{ textTransform:'capitalize' }} onClick={()=>setActiveTab(t)}>
                {t==='dashboard'?'🏠':t==='classes'?'📚':t==='join'?'🎥':'🏆'} {t==='classes'?'My Classes':t==='join'?'Join Class':t==='results'?'My Results':'Dashboard'}
              </button>
            ))}
          </div>
        </div>

        <div className="page-body">
          {/* Stats always visible */}
          <div className="stats-grid mb-6">
            <div className="stat-card"><div className="stat-icon blue">📝</div><div><div className="stat-value">{allResults.length}</div><div className="stat-label">Tests Taken</div></div></div>
            <div className="stat-card"><div className="stat-icon green">🎯</div><div><div className="stat-value">{avgAcc}%</div><div className="stat-label">Avg Accuracy</div></div></div>
            <div className="stat-card"><div className="stat-icon purple">🏆</div><div><div className="stat-value">{Math.max(...allResults.map(r=>r.accuracy))}%</div><div className="stat-label">Best Score</div></div></div>
            <div className="stat-card"><div className="stat-icon orange">📚</div><div><div className="stat-value">{MY_CLASSES.filter(c=>c.status==='Attended').length}</div><div className="stat-label">Classes Done</div></div></div>
          </div>

          {/* ── DASHBOARD TAB ──────────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <div className="grid-2">
              <div>
                <div className="section-title" style={{ marginBottom:14 }}>📅 Upcoming Class</div>
                {MY_CLASSES.filter(c=>c.status==='Upcoming').map(c=>(
                  <div key={c.id} className="glass-card" style={{ padding:'20px 22px', borderLeft:`4px solid ${c.color}` }}>
                    <div style={{ display:'flex', gap:14, alignItems:'center' }}>
                      <div style={{ fontSize:36 }}>{c.icon}</div>
                      <div>
                        <div style={{ fontWeight:700, color:'var(--text-primary)', fontSize:16 }}>{c.subject}</div>
                        <div style={{ color:'var(--text-muted)', fontSize:13 }}>{c.topic}</div>
                        <div style={{ color:'var(--accent-blue)', fontWeight:600, marginTop:6, fontSize:13 }}>📅 {c.date} · ⏰ {c.time} · ⏱️ {c.duration} mins</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <div className="section-title" style={{ marginBottom:14 }}>🚀 Quick Join Test</div>
                <div className="glass-card" style={{ padding:24 }}>
                  <p style={{ color:'var(--text-muted)', fontSize:14, marginBottom:16 }}>Enter the test code from your teacher to start the assessment.</p>
                  <div className="form-group">
                    <label className="form-label">Test Code</label>
                    <input className="form-input" placeholder="e.g. AI1234" value={testCode} onChange={e=>setTestCode(e.target.value.toUpperCase())} onKeyDown={e=>e.key==='Enter'&&handleJoin()} style={{ textTransform:'uppercase', letterSpacing:'0.15em', fontWeight:700, fontSize:18 }} />
                  </div>
                  <div style={{ fontSize:12, color:'var(--text-muted)', marginBottom:12 }}>💡 Demo code: <span style={{ color:'var(--accent-blue)', fontWeight:700 }}>AI1234</span></div>
                  <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} onClick={handleJoin} disabled={joining}>
                    {joining?<><span className="spinner" style={{ marginRight:8 }} />Joining...</>:'🚀 Join & Start Test'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── MY CLASSES TAB ──────────────────────────────────────── */}
          {activeTab === 'classes' && (
            <div>
              <div className="section-title" style={{ marginBottom:16 }}>📚 All Classes ({MY_CLASSES.length})</div>
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {MY_CLASSES.map(c=>(
                  <div key={c.id} className="glass-card" style={{ padding:'16px 22px', borderLeft:`4px solid ${c.color}` }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <div style={{ display:'flex', gap:14, alignItems:'center' }}>
                        <div style={{ fontSize:32 }}>{c.icon}</div>
                        <div>
                          <div style={{ fontWeight:700, color:'var(--text-primary)', fontSize:15 }}>{c.subject}</div>
                          <div style={{ color:'var(--text-secondary)', fontSize:13 }}>{c.topic}</div>
                        </div>
                      </div>
                      <div style={{ display:'flex', gap:20, alignItems:'center', textAlign:'right' }}>
                        <div>
                          <div style={{ fontSize:13, color:'var(--text-primary)', fontWeight:600 }}>📅 {c.date}</div>
                          <div style={{ fontSize:13, color:'var(--text-muted)' }}>⏰ {c.time} · ⏱️ {c.duration} mins</div>
                        </div>
                        <span className={`badge ${c.status==='Attended'?'badge-green':'badge-orange'}`}>
                          {c.status==='Attended'?'✅ Attended':'🔜 Upcoming'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── JOIN CLASS TAB ──────────────────────────────────────── */}
          {activeTab === 'join' && (
            <div className="grid-2">
              <div>
                <div className="section-title" style={{ marginBottom:16 }}>🎥 Join Online Class</div>
                <div className="glass-card" style={{ padding:28 }}>
                  <div style={{ textAlign:'center', marginBottom:24 }}>
                    <div style={{ fontSize:56 }}>🎓</div>
                    <div style={{ fontWeight:700, color:'var(--text-primary)', fontSize:18, marginTop:8 }}>Join via Google Meet</div>
                    <div style={{ color:'var(--text-muted)', fontSize:14, marginTop:4 }}>Your teacher will share the link before class</div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Paste Google Meet Link</label>
                    <input className="form-input" type="url" placeholder="https://meet.google.com/xxx-xxxx-xxx" value={meetLink} onChange={e=>setMeetLink(e.target.value)} />
                  </div>
                  <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center', marginTop:8 }}
                    onClick={()=>{
                      if (!meetLink.trim()) { toast.error('Please paste a Meet link'); return; }
                      toast.success('Opening Google Meet...');
                      setTimeout(()=>window.open(meetLink,'_blank'),500);
                    }}>
                    🎥 Join Class Now
                  </button>
                </div>

                {/* Instructions */}
                <div className="glass-card" style={{ padding:22, marginTop:16 }}>
                  <div style={{ fontWeight:700, color:'var(--text-primary)', marginBottom:14, fontSize:15 }}>📋 Class Guidelines</div>
                  {[
                    { icon:'📶', text:'Ensure stable internet connection before joining' },
                    { icon:'⏰', text:'Join the class at least 2 minutes before start time' },
                    { icon:'🔇', text:'Keep your microphone muted unless asked to speak' },
                    { icon:'📸', text:'Keep your camera on for attendance' },
                    { icon:'📓', text:'Have your notes ready and avoid distractions' },
                    { icon:'🙋', text:'Raise hand (virtually) to ask questions' },
                  ].map((g,i)=>(
                    <div key={i} style={{ display:'flex', gap:12, alignItems:'center', paddingBottom:10, borderBottom:i<5?'1px solid rgba(255,255,255,0.04)':'none', marginBottom:10 }}>
                      <span style={{ fontSize:20 }}>{g.icon}</span>
                      <span style={{ color:'var(--text-secondary)', fontSize:14 }}>{g.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming schedule */}
              <div>
                <div className="section-title" style={{ marginBottom:16 }}>📅 Recent & Upcoming</div>
                <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                  {MY_CLASSES.slice(0,6).map(c=>(
                    <div key={c.id} className="glass-card" style={{ padding:'14px 18px', cursor:'pointer' }}
                      onClick={()=>{ if(c.status==='Upcoming') { setMeetLink('https://meet.google.com/demo-class'); toast('Link pre-filled!',{icon:'🔗'}); } }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                          <span style={{ fontSize:22 }}>{c.icon}</span>
                          <div>
                            <div style={{ fontWeight:600, color:'var(--text-primary)', fontSize:14 }}>{c.subject}</div>
                            <div style={{ color:'var(--text-muted)', fontSize:12 }}>{c.date} · {c.time}</div>
                          </div>
                        </div>
                        <span className={`badge ${c.status==='Attended'?'badge-green':'badge-orange'}`} style={{ fontSize:11 }}>
                          {c.status==='Attended'?'✅ Done':'🔜 Soon'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── MY RESULTS TAB ─────────────────────────────────────── */}
          {activeTab === 'results' && (
            <div>
              <div className="section-title" style={{ marginBottom:16 }}>🏆 All Test Results ({allResults.length})</div>
              <div className="table-wrapper glass-card" style={{ padding:0 }}>
                <table className="data-table">
                  <thead><tr><th>#</th><th>Test Name</th><th>Code</th><th>Score</th><th>Accuracy</th><th>Time</th><th>Performance</th><th>Date</th></tr></thead>
                  <tbody>
                    {[...allResults].reverse().map((r,i)=>(
                      <tr key={r.id}>
                        <td style={{ color:'var(--text-muted)' }}>{i+1}</td>
                        <td style={{ fontWeight:600, color:'var(--text-primary)', fontSize:13 }}>{r.name}</td>
                        <td><code style={{ color:'var(--accent-blue)', fontWeight:700 }}>{r.code}</code></td>
                        <td style={{ fontWeight:700 }}>{r.score}/15</td>
                        <td>
                          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                            <div style={{ width:44, height:5, background:'rgba(255,255,255,0.08)', borderRadius:4, overflow:'hidden' }}>
                              <div style={{ height:'100%', width:`${r.accuracy}%`, background:r.accuracy>=85?'var(--accent-green)':r.accuracy>=65?'var(--accent-blue)':'var(--accent-orange)', borderRadius:4 }} />
                            </div>
                            <span style={{ fontWeight:700, color:r.accuracy>=85?'var(--accent-green)':r.accuracy>=65?'var(--accent-blue)':'var(--accent-orange)', fontSize:13 }}>{r.accuracy}%</span>
                          </div>
                        </td>
                        <td style={{ color:'var(--text-muted)', fontSize:13 }}>{r.timeTaken}</td>
                        <td><span className={`badge ${labelColor(r.label)}`}>{r.label==='Excellent'?'🏆':r.label==='Good'?'👍':'📚'} {r.label}</span></td>
                        <td style={{ color:'var(--text-muted)', fontSize:13 }}>{r.date}</td>
                      </tr>
                    ))}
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
