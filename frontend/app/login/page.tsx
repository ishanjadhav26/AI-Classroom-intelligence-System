'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';
import toast from 'react-hot-toast';
import styles from '../auth.module.css';

// In-memory demo accounts — no backend needed
const DEMO_ACCOUNTS: Record<string, { name: string; email: string; role: 'admin' | 'teacher' | 'student' }> = {
  'admin@classroom.ai':   { name: 'Admin Manager',       email: 'admin@classroom.ai',   role: 'admin' },
  'teacher@demo.com':     { name: 'Dr. Aarav Patel',      email: 'teacher@demo.com',     role: 'teacher' },
  'sarah@demo.com':       { name: 'Prof. Sarah Jenkins',  email: 'sarah@demo.com',       role: 'teacher' },
  'student@demo.com':     { name: 'Ishan Sharma',         email: 'student@demo.com',     role: 'student' },
  'priya@student.com':    { name: 'Priya Desai',          email: 'priya@student.com',    role: 'student' },
  'rohan@student.com':    { name: 'Rohan Gupta',          email: 'rohan@student.com',    role: 'student' },
};

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      const key = form.email.toLowerCase().trim();
      // Accept any known account OR any email with any password
      let account = DEMO_ACCOUNTS[key];
      if (!account) {
        // Auto-create a student account for any unknown email
        account = {
          name: form.email.split('@')[0].replace(/[._]/g, ' '),
          email: form.email,
          role: 'student',
        };
      }

      const fakeToken = `demo-token-${account.role}-${Date.now()}`;
      const fakeUser = { _id: `uid-${Date.now()}`, ...account };

      login(fakeToken, fakeUser);
      toast.success(`Welcome back, ${account.name}! 🎉`);

      if (account.role === 'admin') router.push('/admin');
      else if (account.role === 'teacher') router.push('/teacher');
      else router.push('/student');
      setLoading(false);
    }, 600);
  };

  const quickLogin = (email: string) => {
    setForm({ email, password: 'demo123' });
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.glow} />
      <div className={styles.glow2} />
      <div className={styles.card}>
        <div className={styles.header}>
          <Link href="/" className={styles.logo}>
            <span className={styles.logoIcon}>🧠</span>
            <span className={styles.logoText}>AI Classroom</span>
          </Link>
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.subtitle}>Sign in to your account to continue</p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              id="email"
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="Any password works in demo mode"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <div className={styles.demoSection}>
            <p className={styles.demoTitle}>Quick demo login:</p>
            <div className={styles.demoButtons}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => quickLogin('admin@classroom.ai')}>👑 Admin</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => quickLogin('teacher@demo.com')}>👨‍🏫 Teacher</button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => quickLogin('student@demo.com')}>👨‍🎓 Student</button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" style={{ justifyContent: 'center' }} disabled={loading}>
            {loading ? <span className="spinner" /> : 'Sign In →'}
          </button>
        </form>

        <p className={styles.switchText}>
          Don&apos;t have an account? <Link href="/signup" className={styles.switchLink}>Create one</Link>
        </p>
      </div>
    </div>
  );
}
