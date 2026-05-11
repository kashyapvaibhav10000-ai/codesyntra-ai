import { create } from 'zustand';

export type InputMethod = 'repo-url' | 'zip-upload' | 'prompt';

interface ProjectState {
  inputMethod: InputMethod | null;
  repoUrl: string;
  uploadedFile: File | null;
  uploadProgress: number;
  uploadedProjectId: string | null;
  prompt: string;
  activeSessionId: string | null;
  setInputMethod: (method: InputMethod) => void;
  setRepoUrl: (url: string) => void;
  setUploadedFile: (file: File | null) => void;
  setUploadProgress: (pct: number) => void;
  setUploadedProjectId: (id: string | null) => void;
  setPrompt: (prompt: string) => void;
  setActiveSessionId: (id: string | null) => void;
  reset: () => void;
}

const initialState = {
  inputMethod: null,
  repoUrl: '',
  uploadedFile: null,
  uploadProgress: 0,
  uploadedProjectId: null,
  prompt: '',
  activeSessionId: null,
};

export const useProjectStore = create<ProjectState>()((set) => ({
  ...initialState,
  setInputMethod: (inputMethod) => set({ inputMethod }),
  setRepoUrl: (repoUrl) => set({ repoUrl }),
  setUploadedFile: (uploadedFile) => set({ uploadedFile }),
  setUploadProgress: (uploadProgress) => set({ uploadProgress }),
  setUploadedProjectId: (uploadedProjectId) => set({ uploadedProjectId }),
  setPrompt: (prompt) => set({ prompt }),
  setActiveSessionId: (activeSessionId) => set({ activeSessionId }),
  reset: () => set(initialState),
}));
