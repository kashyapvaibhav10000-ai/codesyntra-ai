'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Button } from '@/components/ui';
import { Navbar } from '@/components/layout/Navbar';
import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/store/auth.store';

const features = [
  {
    title: 'Repo Analysis',
    desc: 'Paste a GitHub URL. Get compatibility scores, architecture patterns, and production gap analysis.',
    icon: '⬡',
  },
  {
    title: 'ZIP Upload',
    desc: 'Upload your source code. AI detects your stack, dependencies, and recommends matching repositories.',
    icon: '⬡',
  },
  {
    title: 'Natural Language',
    desc: 'Describe what you need. "Need a scalable auth module" returns ranked repos with explanations.',
    icon: '⬡',
  },
];

export default function LandingPage(): React.ReactElement {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 flex flex-col">
        {/* Hero */}
        <section className="flex-1 flex items-center justify-center px-4 py-24">
          <div className="max-w-3xl w-full text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <span className="inline-flex items-center px-3 py-1 rounded-pill border border-border text-xs text-muted mb-6">
                AI-Powered Developer Intelligence
              </span>
              <h1 className="text-5xl md:text-6xl font-bold text-primary leading-[1.1] mb-6">
                Find the right code,<br />faster.
              </h1>
              <p className="text-lg text-muted max-w-xl mx-auto mb-10">
                Upload your project or describe what you need. CodeSyntra analyzes your stack
                and surfaces compatible GitHub repositories, reusable modules, and architecture patterns.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                {isAuthenticated ? (
                  <Link href="/dashboard">
                    <Button size="lg">Go to Dashboard</Button>
                  </Link>
                ) : (
                  <Button
                    size="lg"
                    onClick={() => { window.location.href = authApi.getGithubAuthUrl(); }}
                    leftIcon={
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                      </svg>
                    }
                  >
                    Sign in with GitHub
                  </Button>
                )}
                <Link href="/search">
                  <Button variant="secondary" size="lg">Browse Repos</Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-border px-4 py-16">
          <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i, duration: 0.35 }}
                className="bg-background border border-border rounded-card p-6"
              >
                <span className="text-2xl mb-4 block text-muted">{f.icon}</span>
                <h3 className="text-base font-semibold text-primary mb-2">{f.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-4 py-6 text-center text-xs text-muted">
        CodeSyntra AI — Developer Intelligence Platform
      </footer>
    </div>
  );
}
