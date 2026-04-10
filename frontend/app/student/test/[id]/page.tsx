'use client';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import { startTest, submitTest } from '@/lib/api';
import toast from 'react-hot-toast';
import styles from './test.module.css';

export default function TestPage() {
  const { id } = useParams() as { id: string };
  const { user } = useAuth();
  const router = useRouter();

  const [questions, setQuestions] = useState<any[]>([]);
  const [submission, setSubmission] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [starting, setStarting] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [tabSwitches, setTabSwitches] = useState(0);

  // Anti-cheat: detect tab switching
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && submission && !result) {
        setTabSwitches((prev) => {
          const next = prev + 1;
          toast.error(`⚠️ Tab switch detected! (${next}/3 warning${next >= 3 ? 's — will be flagged' : 's'})`);
          return next;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [submission, result]);

  // Start test
  useEffect(() => {
    if (!user) return;
    const init = async () => {
      try {
        const { data } = await startTest(id);
        setSubmission(data.submission);
        setQuestions(data.questions);
        setTimeLeft((data.submission.test?.duration || 30) * 60);
      } catch (err: any) {
        toast.error(err.response?.data?.message || 'Failed to start test');
        router.back();
      } finally { setStarting(false); }
    };
    init();
  }, [id, user]);

  // Timer
  useEffect(() => {
    if (!submission || result || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); handleSubmit(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [submission, result]);

  const handleSubmit = useCallback(async () => {
    if (!submission || submitting) return;
    setSubmitting(true);
    try {
      // key answers by question text (fallback)
      const keyed: Record<string, string> = {};
      questions.forEach((q) => { keyed[q._id || q.question] = answers[q._id || q.question] || ''; });
      const { data } = await submitTest(id, {
        submissionId: submission._id,
        answers: keyed,
        timeTaken: (submission.test?.duration || 30) * 60 - timeLeft,
        tabSwitches,
      });
      setResult(data);
      toast.success(`Test submitted! Score: ${data.percentage}%`);
    } catch (err: any) { toast.error(err.response?.data?.message || 'Submit failed'); }
    finally { setSubmitting(false); }
  }, [submission, answers, timeLeft, tabSwitches, questions]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const progress = questions.length ? Math.round((Object.keys(answers).length / questions.length) * 100) : 0;

  if (starting) return (
    <div className="loading-screen"><div className="spinner" /><p style={{ color: 'var(--text-muted)', marginTop: 16 }}>Loading your test...</p></div>
  );

  if (result) return (
    <div className={styles.resultWrapper}>
      <div className={styles.resultCard}>
        <div className={styles.resultIcon}>{result.percentage >= 70 ? '🏆' : result.percentage >= 40 ? '📊' : '📝'}</div>
        <h1 className={styles.resultTitle}>Test Completed!</h1>
        <div className={styles.resultScore} style={{ color: result.percentage >= 70 ? 'var(--accent-green)' : result.percentage >= 40 ? 'var(--accent-orange)' : 'var(--accent-red)' }}>
          {result.percentage}%
        </div>
        <p className={styles.resultSub}>{result.score} / {result.submission?.totalQuestions} correct</p>
        {result.submission?.flagged && (
          <div className={styles.flagBanner}>⚠️ This submission was flagged for suspicious activity ({result.submission.tabSwitches} tab switches)</div>
        )}
        <div className={styles.resultGrid}>
          <div className={styles.resultStat}><span className={styles.resultStatNum}>{result.score}</span><span>Correct</span></div>
          <div className={styles.resultStat}><span className={styles.resultStatNum}>{result.submission?.totalQuestions - result.score}</span><span>Wrong</span></div>
          <div className={styles.resultStat}><span className={styles.resultStatNum}>{result.percentage}%</span><span>Score</span></div>
        </div>
        <button className="btn btn-primary btn-lg" onClick={() => router.push('/student')}>← Back to Dashboard</button>
      </div>
    </div>
  );

  const q = questions[currentQ];

  return (
    <div className={styles.testWrapper}>
      {/* Top bar */}
      <div className={styles.testBar}>
        <div className={styles.testBarLeft}>
          <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Question {currentQ + 1} / {questions.length}</span>
        </div>
        <div className={styles.testBarCenter}>
          <div style={{ width: 200 }}>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{progress}% answered</span>
        </div>
        <div className={styles.timerBox} style={{ color: timeLeft < 60 ? 'var(--accent-red)' : timeLeft < 300 ? 'var(--accent-orange)' : 'var(--accent-green)' }}>
          ⏱ {formatTime(timeLeft)}
        </div>
      </div>

      <div className={styles.testBody}>
        {/* Question Panel */}
        <div className={styles.questionPanel}>
          <div className={styles.qMeta}>
            <span className={`badge ${q?.difficulty === 'easy' ? 'badge-green' : q?.difficulty === 'hard' ? 'badge-red' : 'badge-orange'}`}>
              {q?.difficulty}
            </span>
            <span className="badge badge-blue">{q?.type === 'mcq' ? 'Multiple Choice' : 'Short Answer'}</span>
            {q?.topic && <span className="badge badge-purple">{q.topic}</span>}
          </div>
          <h2 className={styles.questionText}>{q?.question}</h2>

          {q?.type === 'mcq' && q?.options?.length > 0 && (
            <div className={styles.options}>
              {q.options.map((opt: string, i: number) => {
                const key = q._id || q.question;
                const selected = answers[key] === opt;
                return (
                  <button key={i} id={`option-${i}`}
                    className={`${styles.option} ${selected ? styles.optionSelected : ''}`}
                    onClick={() => setAnswers({ ...answers, [key]: opt })}>
                    <span className={styles.optionLetter}>{String.fromCharCode(65 + i)}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {q?.type === 'short_answer' && (
            <textarea
              className={`form-input form-textarea ${styles.shortAnswer}`}
              placeholder="Type your answer here..."
              value={answers[q._id || q.question] || ''}
              onChange={(e) => setAnswers({ ...answers, [q._id || q.question]: e.target.value })}
            />
          )}

          {/* Nav */}
          <div className={styles.qNav}>
            <button className="btn btn-secondary" disabled={currentQ === 0} onClick={() => setCurrentQ(currentQ - 1)}>← Prev</button>
            {currentQ < questions.length - 1
              ? <button className="btn btn-primary" onClick={() => setCurrentQ(currentQ + 1)}>Next →</button>
              : <button className="btn btn-success" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? <span className="spinner" /> : '✅ Submit Test'}
                </button>
            }
          </div>
        </div>

        {/* Question Navigator */}
        <div className={styles.qNav2}>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 12 }}>Question Navigator</div>
          <div className={styles.qGrid}>
            {questions.map((q2, i) => {
              const key = q2._id || q2.question;
              const answered = !!answers[key];
              return (
                <button key={i} id={`nav-q-${i}`}
                  className={`${styles.qDot} ${i === currentQ ? styles.qDotCurrent : answered ? styles.qDotAnswered : ''}`}
                  onClick={() => setCurrentQ(i)}>{i + 1}</button>
              );
            })}
          </div>
          <div className={styles.qLegend}>
            <span><span className={styles.dotGreen} />Answered</span>
            <span><span className={styles.dotBlue} />Current</span>
            <span><span className={styles.dotGray} />Unanswered</span>
          </div>
          <button className="btn btn-success w-full" style={{ marginTop: 20, justifyContent: 'center' }} onClick={handleSubmit} disabled={submitting}>
            {submitting ? <span className="spinner" /> : '✅ Submit Test'}
          </button>
        </div>
      </div>
    </div>
  );
}
