'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import toast from 'react-hot-toast';

const SCHEDULE = [
  { subject: 'Artificial Intelligence', topic: 'Neural Networks Intro',    date: '9 Apr 2024', time: '10:00 AM', duration: 60,  status: 'Upcoming', link: 'https://meet.google.com/abc-defg-hij' },
  { subject: 'Machine Learning',        topic: 'Decision Tree Lab',        date: '10 Apr 2024', time: '11:30 AM', duration: 75,  status: 'Upcoming', link: 'https://meet.google.com/xyz-mnop-qrs' },
  { subject: 'Deep Learning',           topic: 'CNN Architecture Review',  date: '11 Apr 2024', time: '2:00 PM',  duration: 90,  status: 'Upcoming', link: 'https://meet.google.com/lmn-uvwx-yz1' },
  { subject: 'Python Programming',      topic: 'Module Systems & Packages', date: '8 Apr 2024', time: '3:00 PM',  duration: 60,  status: 'Done',     link: '' },
  { subject: 'Data Structures',         topic: 'Graph Traversal Recap',    date: '6 Apr 2024', time: '10:00 AM', duration: 75,  status: 'Done',     link: '' },
];

const GUIDELINES = [
  { icon: '⏰', text: 'Join the class at least 2 minutes before the scheduled start time.' },
  { icon: '📶', text: 'Ensure you have a stable internet connection before joining.' },
  { icon: '🔇', text: 'Keep your microphone muted unless the teacher asks you to speak.' },
  { icon: '📸', text: 'Turn your camera ON if the class requires video attendance.' },
  { icon: '🚫', text: 'No third person or background noise allowed during the lecture.' },
  { icon: '📓', text: 'Keep your notes or textbook ready before the class begins.' },
  { icon: '✋', text: 'Use the "Raise Hand" feature to ask questions instead of interrupting.' },
  { icon: '🎓', text: 'Maintain discipline and focus for the entire duration of the class.' },
];

export default function JoinClass() {
  const { user } = useAuth();
  const router   = useRouter();

  useEffect(() => {
    if (user && user.role !== 'student') router.push('/login');
  }, [user]);

  const [meetLink, setMeetLink] = useState('');
  const [joining,  setJoining]  = useState(false);

  const handleJoin = () => {
    const link = meetLink.trim();
    if (!link) { toast.error('Please paste a Google Meet link first'); return; }
    if (!link.startsWith('http')) { toast.error('Please enter a valid URL'); return; }
    setJoining(true);
    toast.success('Opening Google Meet... 🎓');
    setTimeout(() => { window.open(link, '_blank'); setJoining(false); }, 600);
  };

  const handleQuickJoin = (link: string) => {
    if (!link) { toast.error('No link available for past classes'); return; }
    toast.success('Opening class link...');
    setTimeout(() => window.open(link, '_blank'), 400);
  };

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <div className="page-title">Join Class</div>
            <div className="page-subtitle">Connect to your live online classes</div>
          </div>
        </div>

        <div className="page-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>

            {/* LEFT — Join input + guidelines */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Hero Join Card */}
              <div className="glass-card" style={{ padding: 28 }}>
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                  <div style={{ fontSize: 60, marginBottom: 8 }}>🎥</div>
                  <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: 20 }}>Join via Google Meet</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
                    Paste the link shared by your teacher to join the live class
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 14 }}>
                  <label className="form-label">Paste Google Meet Link</label>
                  <input
                    className="form-input"
                    type="url"
                    placeholder="https://meet.google.com/xxx-xxxx-xxx"
                    value={meetLink}
                    onChange={e => setMeetLink(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleJoin()}
                    style={{ fontSize: 14 }}
                  />
                </div>

                <button
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center', fontSize: 15, padding: '13px 0' }}
                  onClick={handleJoin}
                  disabled={joining}
                >
                  {joining
                    ? <><span className="spinner" style={{ marginRight: 8 }} />Joining Class...</>
                    : '🎥 Join Class Now'}
                </button>

                <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(99,102,241,0.08)', borderRadius: 10, border: '1px solid rgba(99,102,241,0.2)' }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>💡 Quick test — click to pre-fill a demo link:</div>
                  <button
                    style={{ background: 'none', border: 'none', color: 'var(--accent-blue)', fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: 0, fontFamily: 'monospace' }}
                    onClick={() => setMeetLink('https://meet.google.com/abc-defg-hij')}
                  >
                    https://meet.google.com/abc-defg-hij
                  </button>
                </div>
              </div>

              {/* Guidelines */}
              <div className="glass-card" style={{ padding: 24 }}>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: 16, marginBottom: 16 }}>
                  📋 Class Instructions
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                  {GUIDELINES.map((g, i) => (
                    <div key={i} style={{
                      display: 'flex', gap: 14, alignItems: 'flex-start',
                      padding: '11px 0',
                      borderBottom: i < GUIDELINES.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                    }}>
                      <span style={{ fontSize: 20, minWidth: 28, textAlign: 'center' }}>{g.icon}</span>
                      <span style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.5 }}>{g.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT — Upcoming schedule */}
            <div>
              <div className="section-title" style={{ marginBottom: 14 }}>📅 Class Schedule</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {SCHEDULE.map((s, i) => (
                  <div key={i} className="glass-card" style={{
                    padding: '16px 20px',
                    borderLeft: `4px solid ${s.status === 'Upcoming' ? '#6366f1' : '#6b7280'}`,
                    opacity: s.status === 'Done' ? 0.75 : 1,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 15 }}>{s.subject}</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 2 }}>{s.topic}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 6 }}>
                          📅 {s.date} &nbsp;·&nbsp; ⏰ {s.time} &nbsp;·&nbsp; ⏱️ {s.duration} mins
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
                        <span className={`badge ${s.status === 'Upcoming' ? 'badge-green' : 'badge-orange'}`}>
                          {s.status === 'Upcoming' ? '🔜 Upcoming' : '✅ Done'}
                        </span>
                        {s.status === 'Upcoming' && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleQuickJoin(s.link)}
                            style={{ fontSize: 12 }}
                          >
                            🎥 Join
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
