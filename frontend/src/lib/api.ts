import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_URL,
});

// ── Token management ──
export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export function isTokenExpired(token: string | null): boolean {
  if (!token) return true;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp;
    if (!exp) return false;
    // Refresh if expires within 2 minutes
    return Date.now() >= (exp * 1000) - 120000;
  } catch {
    return true;
  }
}

export function getRefreshToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('refresh_token');
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem('token', access);
  localStorage.setItem('refresh_token', refresh);
}

export function clearTokens() {
  const refresh = getRefreshToken();
  localStorage.removeItem('token');
  localStorage.removeItem('refresh_token');
  if (refresh) {
    // Best-effort revocation of the refresh token on the server
    axios.post(`${API_URL}/api/auth/logout`, { refresh_token: refresh }).catch(() => {});
  }
}

// ── Request interceptor: attach access token ──
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Response interceptor: auto-refresh on 401 ──
let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: any) => void; reject: (e: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        clearTokens();
        sessionStorage.setItem('session_expired', '1');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const res = await axios.post(`${API_URL}/api/auth/refresh`, {
          refresh_token: refreshToken,
        });
        setTokens(res.data.access_token, res.data.refresh_token);
        processQueue(null, res.data.access_token);
        originalRequest.headers.Authorization = `Bearer ${res.data.access_token}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearTokens();
        sessionStorage.setItem('session_expired', '1');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

// ── Documents ──
export interface Document {
  id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  status: 'uploaded' | 'extracting' | 'classifying' | 'extracting_fields' | 'ready' | 'failed';
  doc_type: string | null;
  error: string | null;
  created_at: string;
  updated_at?: string;
  extracted_text?: string | null;
  fields?: Record<string, unknown> | null;
}

export const documentsApi = {
  list: () => api.get<Document[]>('/api/documents'),
  upload: (file: File, onProgress?: (percent: number) => void) => {
    const form = new FormData();
    form.append('file', file);
    return api.post<Document>('/api/documents', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (e.total && onProgress) {
          onProgress(Math.round((e.loaded * 100) / e.total));
        }
      },
    });
  },
  get: (id: string) => api.get<Document>(`/api/documents/${id}`),
  status: (id: string) => api.get<{ id: string; status: string; doc_type: string | null; error: string | null }>(`/api/documents/${id}/status`),
  delete: (id: string) => api.delete(`/api/documents/${id}`),
};

// ── Knowledge ──
export interface SearchHit {
  chunk_id: string;
  document_id: string | null;
  title: string | null;
  content: string;
  score: number;
}

export interface AskResponse {
  answer: string;
  sources: SearchHit[];
}

export interface KnowledgeDocumentItem {
  id: string;
  title: string;
  source: string | null;
  created_at: string;
}

export const knowledgeApi = {
  list: () => api.get<KnowledgeDocumentItem[]>('/api/knowledge/documents'),
  upload: (file: File, title?: string) => {
    const form = new FormData();
    form.append('file', file);
    if (title) form.append('title', title);
    return api.post('/api/knowledge/documents', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  search: (query: string, limit = 5) => api.post<{ hits: SearchHit[] }>('/api/knowledge/search', { query, limit }),
  ask: (question: string, limit = 5) => api.post<AskResponse>('/api/knowledge/ask', { question, limit }),
};

// ── Dashboard ──
export interface ActivityPoint {
  date: string;
  documents: number;
  messages: number;
  tasks: number;
  users: number;
}

export interface DashboardMetrics {
  users_total: number;
  users_by_role: Record<string, number>;
  documents_total: number;
  documents_by_status: Record<string, number>;
  documents_by_type: Record<string, number>;
  tasks_total: number;
  tasks_by_status: Record<string, number>;
  knowledge_documents: number;
  knowledge_chunks: number;
  chat_sessions: number;
  chat_messages: number;
  generated_at: string;
  activity: ActivityPoint[];
}

export const dashboardApi = {
  summary: () => api.get<DashboardMetrics>('/api/dashboard/summary'),
};

// ── Chat ──
export interface ChatSession {
  id: string;
  title: string | null;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  role: 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls: any;
  created_at: string;
}

export const chatApi = {
  createSession: () => api.post<ChatSession>('/api/chat/sessions'),
  listSessions: () => api.get<ChatSession[]>('/api/chat/sessions'),
  renameSession: (sessionId: string, title: string) =>
    api.patch<ChatSession>(`/api/chat/sessions/${sessionId}`, { title }),
  getMessages: (sessionId: string) => api.get<ChatMessage[]>(`/api/chat/sessions/${sessionId}/messages`),
  sendMessage: (sessionId: string, content: string) => `${API_URL}/api/chat/sessions/${sessionId}/messages`,
  deleteSession: (sessionId: string) => api.delete(`/api/chat/sessions/${sessionId}`),
};

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
  document_id: string | null;
  created_at: string;
  updated_at: string;
}

export const tasksApi = {
  list: () => api.get<Task[]>('/api/tasks'),
  create: (data: { title: string; description?: string; document_id?: string }) =>
    api.post<Task>('/api/tasks', data),
  update: (id: string, data: { title?: string; description?: string; status?: string }) =>
    api.patch<Task>(`/api/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/api/tasks/${id}`),
};
