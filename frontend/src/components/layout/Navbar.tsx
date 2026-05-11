'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { clsx } from 'clsx';
import { ThemeToggle } from './ThemeToggle';
import { Button } from '@/components/ui';
import { useAuthStore } from '@/store/auth.store';
import { authApi } from '@/lib/api/auth';

export function Navbar(): React.ReactElement {
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const pathname = usePathname();

  const handleLogout = async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      clearAuth();
    }
  };

  return (
    <header className="h-14 border-b border-border bg-background sticky top-0 z-40">
      <div className="h-full max-w-screen-xl mx-auto px-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-semibold text-primary text-sm">
            <span className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
              <span className="text-background text-xs font-bold">CS</span>
            </span>
            CodeSyntra
          </Link>
          {isAuthenticated && (
            <nav className="hidden md:flex items-center gap-1">
              {[
                { href: '/dashboard', label: 'Dashboard' },
                { href: '/search', label: 'Search' },
                { href: '/upload/repo', label: 'Analyze Repo' },
              ].map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={clsx(
                    'px-3 py-1.5 rounded-btn text-sm transition-colors',
                    pathname === href
                      ? 'bg-surface text-primary font-medium'
                      : 'text-muted hover:text-primary hover:bg-surface'
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              {user.avatarUrl && (
                <Image
                  src={user.avatarUrl}
                  alt={user.username}
                  width={28}
                  height={28}
                  className="rounded-full border border-border"
                />
              )}
              <span className="text-sm text-primary hidden sm:block">{user.username}</span>
              <Button variant="ghost" size="sm" onClick={() => void handleLogout()}>
                Sign out
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={() => { window.location.href = authApi.getGithubAuthUrl(); }}
              leftIcon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                </svg>
              }
            >
              Sign in with GitHub
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
