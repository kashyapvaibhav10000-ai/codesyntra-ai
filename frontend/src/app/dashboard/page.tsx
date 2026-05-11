'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Card, Button, Badge } from '@/components/ui';
import { useAuthStore } from '@/store/auth.store';

const quickActions = [
  { href: '/upload/repo', label: 'Analyze GitHub Repo', desc: 'Paste a GitHub URL for instant analysis', icon: '→' },
  { href: '/upload/zip', label: 'Upload ZIP', desc: 'Upload your source code as a ZIP file', icon: '→' },
  { href: '/prompt', label: 'Ask AI', desc: 'Describe what you need in plain English', icon: '→' },
  { href: '/search', label: 'Search Repos', desc: 'Browse and filter GitHub repositories', icon: '→' },
];

export default function DashboardPage(): React.ReactElement {
  const { isAuthenticated, isLoading, user } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace('/login');
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <AppShell>
        <div className="flex items-center justify-center h-64">
          <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="p-6 max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-primary">
              Welcome back{user?.username ? `, ${user.username}` : ''}
            </h1>
            <p className="text-muted mt-1 text-sm">What do you want to analyze today?</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mb-10">
            {quickActions.map((action) => (
              <Link key={action.href} href={action.href}>
                <Card hover padding="md" className="group h-full">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-primary mb-1">{action.label}</h3>
                      <p className="text-xs text-muted">{action.desc}</p>
                    </div>
                    <span className="text-muted group-hover:text-primary transition-colors text-lg">
                      {action.icon}
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          <Card padding="md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-primary">Recent Analyses</h2>
              <Badge>Coming in Phase 4</Badge>
            </div>
            <p className="text-sm text-muted text-center py-8">
              Your recent repository analyses will appear here.
            </p>
          </Card>
        </motion.div>
      </div>
    </AppShell>
  );
}
