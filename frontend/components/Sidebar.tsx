'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';

interface NavItem { label: string; icon: string; href: string; }

const teacherNav: NavItem[] = [
  { label: 'Dashboard',  icon: '📊', href: '/teacher' },
  { label: 'My Courses', icon: '📚', href: '/teacher/courses' },
  { label: 'Analytics',  icon: '📈', href: '/teacher/analytics' },
];

const studentNav: NavItem[] = [
  { label: 'Dashboard',  icon: '🏠', href: '/student' },
  { label: 'My Classes', icon: '📚', href: '/student/courses' },
  { label: 'Join Class', icon: '🎥', href: '/student/join' },
  { label: 'My Results', icon: '🏆', href: '/student/results' },
];

const adminNav: NavItem[] = [
  { label: 'Overview',    icon: '📊', href: '/admin' },
  { label: 'Leaderboard', icon: '🏆', href: '/admin/leaderboard' },
  { label: 'Subjects',    icon: '📚', href: '/admin/courses' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const navItems = user?.role === 'teacher' ? teacherNav : user?.role === 'admin' ? adminNav : studentNav;
  const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">🧠</div>
        <div>
          <div className="sidebar-logo-text">AI Classroom</div>
          <div className="sidebar-logo-sub">Intelligence System</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}
            className={`sidebar-nav-item ${pathname === item.href ? 'active' : ''}`}>
            <span className="sidebar-nav-icon">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{user?.name}</div>
            <div className="sidebar-user-role">{user?.role}</div>
          </div>
          <button onClick={logout} title="Logout"
            style={{ background: 'none', color: 'var(--text-muted)', fontSize: '18px', cursor: 'pointer', padding: '4px' }}>
            🚪
          </button>
        </div>
      </div>
    </aside>
  );
}
