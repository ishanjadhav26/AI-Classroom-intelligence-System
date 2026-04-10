'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import Sidebar from '@/components/Sidebar';
import { getCourse, getCourseTests, startTest } from '@/lib/api';
import toast from 'react-hot-toast';

export default function StudentCourseDetail() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetchAll();
  }, [id]);

  const fetchAll = async () => {
    try {
      const [cRes, tRes] = await Promise.all([getCourse(id), getCourseTests(id)]);
      setCourse(cRes.data.course);
      setTests(tRes.data.tests);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  if (loading) return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content loading-screen"><div className="spinner" /></div>
    </div>
  );

  return (
    <div className="dashboard-wrapper">
      <Sidebar />
      <div className="main-content animate-fade">
        <div className="page-header">
          <div>
            <button className="btn btn-secondary btn-sm" style={{ marginBottom: 8 }} onClick={() => router.push('/student')}>← Back</button>
            <div className="page-title">{course?.title}</div>
            <div className="page-subtitle">👨‍🏫 {course?.teacher?.name} · {course?.subject}</div>
          </div>
        </div>

        <div className="page-body">
          <div className="section-title">Available Tests</div>
          {tests.length === 0 ? (
            <div className="empty-state glass-card">
              <div className="empty-state-icon">📝</div>
              <div className="empty-state-title">No tests available yet</div>
              <div className="empty-state-text">Your teacher hasn't published any tests yet. Check back later!</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {tests.map((test) => (
                <div key={test._id} className="glass-card" style={{ padding: 24 }}>
                  <div className="flex-between">
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>{test.title}</div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <span className="badge badge-blue">⏱ {test.duration} min</span>
                        <span className="badge badge-purple">📝 {test.questionsPerStudent} questions</span>
                        <span className="badge badge-green">✅ Available</span>
                      </div>
                    </div>
                    <button className="btn btn-primary" onClick={() => router.push(`/student/test/${test._id}`)}>
                      Start Test →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
