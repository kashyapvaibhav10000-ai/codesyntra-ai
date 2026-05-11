'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Input, Card } from '@/components/ui';
import { useProjectStore } from '@/store/project.store';
import { useCreateRecommendation } from '@/hooks/useRecommendations';
import { useAuthStore } from '@/store/auth.store';
import { extractErrorMessage } from '@/lib/api/client';
import { isValidGithubUrl } from '@codesyntra/shared';

export default function RepoUploadPage(): React.ReactElement {
  const router = useRouter();
  const { user } = useAuthStore();
  const { repoUrl, setRepoUrl, setActiveSessionId } = useProjectStore();
  const [error, setError] = useState('');
  const createRec = useCreateRecommendation();

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError('');
    if (!isValidGithubUrl(repoUrl)) {
      setError('Enter a valid GitHub URL (e.g. https://github.com/owner/repo)');
      return;
    }
    if (!user) { router.push('/login'); return; }
    try {
      const session = await createRec.mutateAsync({
        repositoryUrl: repoUrl,
        userId: user.id,
      });
      setActiveSessionId(session.id);
      router.push(`/recommendations/${session.id}`);
    } catch (err: unknown) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <AppShell>
      <div className="p-6 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-primary mb-2">Analyze GitHub Repository</h1>
          <p className="text-sm text-muted mb-8">
            Paste any public GitHub repository URL. We&apos;ll scan the code, detect the stack,
            and recommend compatible repositories and modules.
          </p>
          <Card padding="md">
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <Input
                label="GitHub Repository URL"
                placeholder="https://github.com/owner/repository"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                error={error}
                hint="Must be a public repository"
                leftIcon={
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                }
              />
              <Button
                type="submit"
                fullWidth
                loading={createRec.isPending}
                disabled={!repoUrl.trim()}
              >
                Analyze Repository
              </Button>
            </form>
          </Card>

          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            {['Stack Detection', 'Repo Matching', 'Gap Analysis'].map((label) => (
              <div key={label} className="p-4 border border-border rounded-card bg-surface">
                <p className="text-xs font-medium text-primary">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AppShell>
  );
}
