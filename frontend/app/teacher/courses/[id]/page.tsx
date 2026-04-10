'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import Sidebar from '@/components/Sidebar';
import { getCourse, getCourseTests, publishTest, getTestAnalytics } from '@/lib/api';
import toast from 'react-hot-toast';

export default function TeacherCourseDetail() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [tests, setTests] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<Record<string, any>>({});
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
    } catch { toast.error('Failed to load course'); }
    finally { setLoading(false); }
  };

  const handlePublish = async (testId: string) => {
    try {
      await publishTest(testId);
      toast.success('Test published! Students can now take it.');
      fetchAll();
    } catch { toast.error('Failed to publish'); }
  };

  const loadAnalytics = async (testId: string) => {
    if (analytics[testId]) return;
    try {
      const { data } = await getTestAnalytics(testId);
      setAnalytics((prev) => ({ ...prev, [testId]: data.analytics }));
    } catch { }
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
            <button className="btn btn-secondary btn-sm" style={{ marginBottom: 8 }} onClick={() => router.push('/teacher')}>
              ← Back
            </button>
            <div className="page-title">{course?.title}</div>
            <div className="page-subtitle">{course?.subject} · Join Code: <strong style={{ color: 'var(--accent-blue)' }}>{course?.joinCode}</strong></div>
          </div>
        </div>

        <div className="page-body">
          <div className="stats-grid mb-6">
            <div className="stat-card">
              <div className="stat-icon blue">👥</div>
              <div><div className="stat-value">{course?.students?.length || 0}</div><div className="stat-label">Students</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple">📝</div>
              <div><div className="stat-value">{tests.length}</div><div className="stat-label">Tests</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">✅</div>
              <div><div className="stat-value">{tests.filter(t => t.isPublished).length}</div><div className="stat-label">Published</div></div>
            </div>
          </div>

          <div className="section-title">Tests & Assessments</div>
          {tests.length === 0 ? (
            <div className="empty-state glass-card">
              <div className="empty-state-icon">📝</div>
              <div className="empty-state-title">No tests yet</div>
              <div className="empty-state-text">Go back to dashboard and click "Generate Test" on this course.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {tests.map((test) => (
                <div key={test._id} className="glass-card" style={{ padding: 24 }}>
                  <div className="flex-between mb-4">
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{test.title}</div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <span className={`badge ${test.isPublished ? 'badge-green' : 'badge-orange'}`}>
                          {test.isPublished ? '✅ Published' : '⏳ Draft'}
                        </span>
                        <span className="badge badge-blue">⏱ {test.duration} min</span>
                        <span className="badge badge-purple">📝 {test.questionsPerStudent} Q/student</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {!test.isPublished && (
                        <button className="btn btn-success btn-sm" onClick={() => handlePublish(test._id)}>Publish</button>
                      )}
                      <button className="btn btn-secondary btn-sm" onClick={() => loadAnalytics(test._id)}>
                        📊 Analytics
                      </button>
                    </div>
                  </div>

                  {analytics[test._id] && (
                    <div style={{ marginTop: 16, padding: 16, background: 'rgba(99,102,241,0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99,102,241,0.1)' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13, marginBottom: 12 }}>📊 Test Analytics</div>
                      {analytics[test._id].total === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No submissions yet.</p>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
                          {[
                            { label: 'Submissions', value: analytics[test._id].total },
                            { label: 'Avg Score', value: `${analytics[test._id].avgScore}%` },
                            { label: 'Highest', value: `${analytics[test._id].highest}%` },
                            { label: 'Flagged', value: analytics[test._id].flagged },
                          ].map((s) => (
                            <div key={s.label} style={{ textAlign: 'center' }}>
                              <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{s.value}</div>
                              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.label}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Students */}
          {course?.students?.length > 0 && (
            <div style={{ marginTop: 32 }}>
              <div className="section-title">Enrolled Students ({course.students.length})</div>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead><tr><th>#</th><th>Name</th><th>Email</th></tr></thead>
                  <tbody>
                    {course.students.map((s: any, i: number) => (
                      <tr key={s._id}>
                        <td>{i + 1}</td>
                        <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{s.name}</td>
                        <td>{s.email}</td>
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
