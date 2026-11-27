import axios from 'axios';
import {
  currentUser,
  dashboardStats,
  resumeData,
  sampleJDs,
  skillGapData,
  mockCompanies,
  preparationPlans,
  mockInterviewQuestions,
  userNotificationPreferences
} from '../data/mockData.js';

// Placeholder Axios instance for Phase 2 backend integration
export const apiClient = axios.create({
  baseURL: (typeof import.meta !== 'undefined' && import.meta?.env?.VITE_API_URL) || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor for JWT auth
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('alignprep_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor placeholder
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

// Simulates a tiny network latency for realism in Phase 1 mock methods
const mockDelay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

// ==========================================
// API Service Methods
// ==========================================

export const apiService = {
  // Backend Health Check
  async checkHealth() {
    const res = await apiClient.get('/health');
    return res.data;
  },

  // Real Backend Auth Endpoints
  async login(email, password) {
    const res = await apiClient.post('/auth/login', { email, password });
    return res.data;
  },

  async register(name, email, password, targetCompany = '', targetRole = '') {
    const res = await apiClient.post('/auth/register', {
      name,
      email,
      password,
      targetCompany,
      targetRole,
    });
    return res.data;
  },

  async getMe() {
    const res = await apiClient.get('/auth/me');
    return res.data;
  },

  // Profile
  async getCurrentUser() {
    try {
      const res = await apiClient.get('/auth/me');
      if (res.data?.user) return res.data.user;
    } catch (e) {
      // Fallback to local user
    }
    await mockDelay();
    return { ...currentUser };
  },

  async updateProfile(updates) {
    const res = await apiClient.put('/auth/profile', updates);
    return res.data;
  },

  // Dashboard - Real MongoDB-backed endpoint
  async getDashboardData() {
    const res = await apiClient.get('/dashboard');
    return res.data?.data || res.data;
  },

  // Resume
  async getResume() {
    try {
      const res = await apiClient.get('/resume/latest');
      return res.data;
    } catch (err) {
      if (err.response?.status === 404) {
        return { success: false, data: null };
      }
      throw err;
    }
  },

  async uploadResume(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post('/resume/upload', formData, {
      headers: {
        'Content-Type': undefined,
      },
    });
    return res.data;
  },

  // Job Description
  async getRecentJDs() {
    const res = await apiClient.get('/jd');
    return res.data?.data || [];
  },

  async analyzeJobDescription(rawText, company, role) {
    const res = await apiClient.post('/jd/analyze', {
      rawContent: rawText,
      company,
      role,
    });
    return res.data?.data;
  },

  async getJdById(id) {
    const res = await apiClient.get(`/jd/${id}`);
    return res.data?.data;
  },

  async deleteJd(id) {
    const res = await apiClient.delete(`/jd/${id}`);
    return res.data;
  },

  // Skill Gap Analysis
  async analyzeSkillGap(jdId, resumeId) {
    const res = await apiClient.post('/skill-gap/analyze', { jdId, resumeId });
    return res.data?.data;
  },

  async getSkillGap(jdId) {
    try {
      const url = jdId ? `/skill-gap/latest?jdId=${jdId}` : '/skill-gap/latest';
      const res = await apiClient.get(url);
      return res.data?.data;
    } catch (err) {
      if (err.response?.status === 404) {
        return null;
      }
      throw err;
    }
  },

  async getSkillGapHistory() {
    const res = await apiClient.get('/skill-gap/history');
    return res.data?.data || [];
  },

  async getSkillGapById(id) {
    const res = await apiClient.get(`/skill-gap/${id}`);
    return res.data?.data;
  },

  // Placement Intelligence Companies & Vector Search
  async getCompanies(params = {}) {
    try {
      const res = await apiClient.get('/placement/companies', { params });
      if (res.data?.success && res.data?.data) {
        return res.data.data;
      }
    } catch (err) {
      console.warn('Fallback to mock companies on placement API error:', err);
    }
    await mockDelay();
    return [...mockCompanies];
  },

  async getCompanyById(companyId) {
    try {
      const res = await apiClient.get(`/placement/company/${companyId}`);
      if (res.data?.success && res.data?.data) {
        return res.data.data;
      }
    } catch (err) {
      console.warn('Fallback to mock company on placement API error:', err);
    }
    await mockDelay();
    const company = mockCompanies.find(
      (c) => c.id.toLowerCase() === (companyId || "").toLowerCase()
    );
    return company || mockCompanies[0];
  },

  async searchPlacementIntelligence(query, filters = {}) {
    const res = await apiClient.post('/placement/search', {
      query,
      ...filters
    }, { timeout: 90000 });
    return res.data;
  },

  async checkPlacementEligibility(recordId, studentProfile) {
    const res = await apiClient.post('/placement/eligibility-check', {
      recordId,
      studentProfile
    });
    return res.data;
  },

  // Placement Intelligence AI Chat (RAG + LLM)
  async chatPlacementAI(question, conversationHistory = []) {
    const res = await apiClient.post('/ai/chat', {
      question,
      conversationHistory
    }, { timeout: 90000 });
    return res.data;
  },

  // Preparation Roadmap - Real MongoDB-backed endpoints
  async getPreparationCatalog() {
    const res = await apiClient.get('/preparation/catalog');
    return res.data;
  },

  async getPreparationPlans() {
    const res = await apiClient.get('/preparation');
    return res.data?.data || [];
  },

  async getPreparationPlanById(planId) {
    const res = await apiClient.get(`/preparation/${planId}`);
    return res.data?.data || res.data;
  },

  async createPreparationPlan({ company, role, days, level }) {
    const res = await apiClient.post('/preparation/generate', {
      company,
      role,
      days: parseInt(days, 10) || 15,
      level,
    });
    return res.data?.data || res.data;
  },

  async togglePreparationTask(planId, taskId) {
    const res = await apiClient.patch(`/preparation/${planId}/tasks/${taskId}`);
    return res.data?.data || res.data;
  },

  async deletePreparationPlan(planId) {
    const res = await apiClient.delete(`/preparation/${planId}`);
    return res.data;
  },

  // Mock Interview - Real MongoDB + AI Evaluator endpoints
  async startMockInterviewSession({ company, role, interviewType, difficulty, questionCount }) {
    const res = await apiClient.post('/interview/start', {
      company,
      role,
      interviewType,
      difficulty,
      questionCount: parseInt(questionCount, 10) || 3,
    });
    return res.data?.data || res.data;
  },

  async getMockInterviewSessions() {
    const res = await apiClient.get('/interview/sessions');
    return res.data?.data || [];
  },

  async getMockInterviewSessionById(sessionId) {
    const res = await apiClient.get(`/interview/sessions/${sessionId}`);
    return res.data?.data || res.data;
  },

  async submitInterviewEvaluation(sessionId, questionId, userAnswer, language = 'java') {
    if (sessionId && sessionId.startsWith('session-') && sessionId.length < 20) {
      // Offline fallback if client-generated id
      await mockDelay(600);
      const question = mockInterviewQuestions.find((q) => q.id === questionId) || mockInterviewQuestions[0];
      return {
        evaluation: question.evaluationCriteria,
      };
    }
    const res = await apiClient.post(`/interview/sessions/${sessionId}/evaluate`, {
      questionId,
      userAnswer,
      language,
    });
    return res.data?.data || res.data;
  },

  async deleteMockInterviewSession(sessionId) {
    const res = await apiClient.delete(`/interview/sessions/${sessionId}`);
    return res.data;
  },

  // Settings
  async getNotificationPreferences() {
    await mockDelay();
    return { ...userNotificationPreferences };
  },

  async updateNotificationPreferences(prefs) {
    await mockDelay(200);
    Object.assign(userNotificationPreferences, prefs);
    return { success: true, preferences: { ...userNotificationPreferences } };
  }
};

export default apiService;
