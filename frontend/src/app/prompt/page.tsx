'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card, Badge } from '@/components/ui';
import { Textarea } from '@/components/ui/Input';
import { useProjectStore } from '@/store/project.store';
import { useCreateRecommendation } from '@/hooks/useRecommendations';
import { useAuthStore } from '@/store/auth.store';
import { extractErrorMessage } from '@/lib/api/client';

const examples = [
  'Need a scalable auth module with JWT and refresh tokens for a Node.js API',
  'Looking for a WebSocket server implementation with rooms and broadcasting',
  'Need a queue system for background job processing with retry logic',
  'Want a React component library with dark mode and accessibility support',
];

export default function PromptPage(): React.ReactElement {
  const router = useRouter();
  const { user } = useAuthStore();
  const { prompt, setPrompt, setActiveSessionId } = useProjectStore();
  const [error, setError] = useState('');
  const createRec = useCreateRecommendation();

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!prompt.trim() || prompt.trim().length < 10) {
      setError('Describe what you need (at least 10 characters)');
      return;
    }
    if (!user) { router.push('/login'); return; }
    setError('');
    try {
      const session = await createRec.mutateAsync({ prompt, userId: user.id });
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
          <h1 className="text-2xl font-bold text-primary mb-2">Ask AI</h1>
          <p className="text-sm text-muted mb-8">
            Describe what you need in plain English. AI will find matching repositories, modules,
            and architecture patterns.
          </p>

          <Card padding="md">
            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <Textarea
                label="What do you need?"
                placeholder="e.g. Need a scalable auth module with JWT, refresh tokens, and GitHub OAuth for a NestJS API"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={5}
                error={error}
                hint={`${prompt.length} / 500 characters`}
                maxLength={500}
              />
              <Button
                type="submit"
                fullWidth
                loading={createRec.isPending}
                disabled={!prompt.trim()}
              >
                Find Matches
              </Button>
            </form>
          </Card>

          <div className="mt-6">
            <p className="text-xs text-muted mb-3 font-medium">Try an example:</p>
            <div className="space-y-2">
              {examples.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setPrompt(ex)}
                  className="w-full text-left px-4 py-3 border border-border rounded-btn text-sm text-muted hover:text-primary hover:border-primary/40 hover:bg-surface transition-colors"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </AppShell>
  );
}
