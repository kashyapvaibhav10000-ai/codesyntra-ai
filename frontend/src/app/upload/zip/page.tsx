'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { Button, Card } from '@/components/ui';
import { useProjectStore } from '@/store/project.store';
import { useCreateRecommendation } from '@/hooks/useRecommendations';
import { useAuthStore } from '@/store/auth.store';
import { repositoryApi } from '@/lib/api/repository';
import { extractErrorMessage } from '@/lib/api/client';
import { clsx } from 'clsx';

const MAX_SIZE_MB = 50;

export default function ZipUploadPage(): React.ReactElement {
  const router = useRouter();
  const { user } = useAuthStore();
  const { uploadedFile, uploadProgress, setUploadedFile, setUploadProgress, setUploadedProjectId, setActiveSessionId } = useProjectStore();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const createRec = useCreateRecommendation();

  const validateFile = (file: File): string | null => {
    if (!file.name.endsWith('.zip')) return 'Only ZIP files accepted';
    if (file.size > MAX_SIZE_MB * 1024 * 1024) return `File must be under ${MAX_SIZE_MB}MB`;
    return null;
  };

  const handleFile = (file: File): void => {
    const err = validateFile(file);
    if (err) { setError(err); return; }
    setError('');
    setUploadedFile(file);
  };

  const handleDrop = (e: React.DragEvent): void => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleAnalyze = async (): Promise<void> => {
    if (!uploadedFile || !user) return;
    setError('');
    setIsUploading(true);
    try {
      const { projectId } = await repositoryApi.uploadZip(uploadedFile, setUploadProgress);
      setUploadedProjectId(projectId);
      const session = await createRec.mutateAsync({ uploadedProjectId: projectId, userId: user.id });
      setActiveSessionId(session.id);
      router.push(`/recommendations/${session.id}`);
    } catch (err: unknown) {
      setError(extractErrorMessage(err));
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <AppShell>
      <div className="p-6 max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-primary mb-2">Upload Source Code</h1>
          <p className="text-sm text-muted mb-8">
            Upload your project as a ZIP file. We detect your tech stack and recommend matching repositories.
          </p>

          <Card padding="none">
            <div
              className={clsx(
                'border-2 border-dashed rounded-card p-12 text-center transition-colors cursor-pointer',
                isDragging ? 'border-primary bg-surface' : 'border-border hover:border-primary/50',
                uploadedFile && 'border-primary bg-surface/50'
              )}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
            >
              <input
                ref={fileRef}
                type="file"
                accept=".zip"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
              />
              <AnimatePresence mode="wait">
                {uploadedFile ? (
                  <motion.div key="file" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="text-3xl mb-3">📦</div>
                    <p className="text-sm font-medium text-primary">{uploadedFile.name}</p>
                    <p className="text-xs text-muted mt-1">
                      {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    <button
                      onClick={(e) => { e.stopPropagation(); setUploadedFile(null); setError(''); }}
                      className="mt-3 text-xs text-muted hover:text-primary underline"
                    >
                      Remove
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="text-3xl mb-3">⬆</div>
                    <p className="text-sm font-medium text-primary">Drop ZIP here or click to browse</p>
                    <p className="text-xs text-muted mt-1">Max {MAX_SIZE_MB}MB</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {isUploading && uploadProgress > 0 && (
              <div className="px-6 pb-4">
                <div className="flex items-center justify-between text-xs text-muted mb-1.5">
                  <span>Uploading…</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 bg-surface rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-primary rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {error && (
              <p className="px-6 pb-4 text-xs text-red-500">{error}</p>
            )}

            <div className="px-6 pb-6">
              <Button
                fullWidth
                loading={isUploading || createRec.isPending}
                disabled={!uploadedFile}
                onClick={() => void handleAnalyze()}
              >
                Analyze Code
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    </AppShell>
  );
}
