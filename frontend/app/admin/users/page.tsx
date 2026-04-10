'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// /admin/users is no longer linked from the sidebar — redirect to leaderboard
export default function AdminUsersRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/admin/leaderboard'); }, []);
  return null;
}
