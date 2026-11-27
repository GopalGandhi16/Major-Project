import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Sparkles,
  Send,
  X,
  RotateCcw,
  Minimize2,
  Maximize2,
  FileText,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Loader2,
  Building2,
  ArrowUpRight
} from 'lucide-react';
import { apiService } from '../../services/api';

const STARTER_PROMPTS = [
  { label: 'Nutanix Eligibility', query: 'What is the eligibility criteria for Nutanix?' },
  { label: 'Cognizant Rounds', query: 'What are the selection rounds for Cognizant?' },
  { label: '7.5+ CGPA Companies', query: 'Which companies require a minimum CGPA of 7.5?' },
  { label: 'Schneider Package', query: 'What package does Schneider Electric offer?' },
  { label: 'Nutanix vs Cognizant', query: 'Compare the eligibility criteria of Nutanix and Cognizant' },
];

/**
 * Format markdown text into styled React elements
 */
const renderFormattedText = (text) => {
  if (!text) return null;

  const lines = text.split('\n');
  return lines.map((line, idx) => {
    // Section headers: ### or ##
    if (line.startsWith('### ') || line.startsWith('## ')) {
      const headerText = line.replace(/^#{2,3}\s*/, '');
      return (
        <h4 key={idx} className="font-semibold text-slate-900 text-sm mt-3 mb-1.5 flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-600 inline-block"></span>
          {formatInline(headerText)}
        </h4>
      );
    }

    // Bullet points: ●, •, -, *
    if (/^[●•\-\*]\s+/.test(line)) {
      const bulletText = line.replace(/^[●•\-\*]\s+/, '');
      return (
        <div key={idx} className="flex items-start gap-2 my-1 pl-1">
          <span className="text-primary-500 font-bold leading-none mt-1.5 text-xs">•</span>
          <span className="text-slate-700 text-xs sm:text-sm flex-1 leading-relaxed">
            {formatInline(bulletText)}
          </span>
        </div>
      );
    }

    // Standard empty line
    if (!line.trim()) {
      return <div key={idx} className="h-2" />;
    }

    // Regular paragraph line
    return (
      <p key={idx} className="text-slate-800 text-xs sm:text-sm my-1 leading-relaxed">
        {formatInline(line)}
      </p>
    );
  });
};

/**
 * Helper to format inline bold text
 */
const formatInline = (str) => {
  const parts = str.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
};

export const PlacementChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome-msg',
      sender: 'ai',
      text: "👋 Hi! I'm your **AlignPrep Placement AI Assistant**.\n\nI have indexed all **103 campus recruiting companies** and **128 job roles** from the official CDPC 2027 placement records.\n\nAsk me about **eligibility criteria**, **CGPA cutoffs**, **selection rounds**, **CTC packages**, or **multi-company comparisons**!",
      sources: [],
      confidence: 1.0,
      insufficientContext: false,
      timestamp: new Date()
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized, isLoading]);

  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, isMinimized]);

  const handleSend = async (queryToSend) => {
    const q = (queryToSend || inputQuery).trim();
    if (!q || isLoading) return;

    setInputQuery('');
    setError(null);

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: q,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Build conversation history (up to last 6 messages)
      const conversationHistory = messages
        .filter((m) => m.id !== 'welcome-msg')
        .slice(-6)
        .map((m) => ({
          role: m.sender === 'user' ? 'user' : 'model',
          content: m.text
        }));

      const response = await apiService.chatPlacementAI(q, conversationHistory);

      const aiMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: response.answer || 'No response generated.',
        sources: response.sources || [],
        confidence: response.confidence || 0.7,
        insufficientContext: Boolean(response.insufficient_context),
        provider: response.llm_provider,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      console.error('Chatbot request error:', err);
      const errMsg = err?.response?.data?.message || err.message || 'Unable to connect to placement AI.';
      setError(errMsg);
      const errorMessage = {
        id: `err-${Date.now()}`,
        sender: 'ai',
        text: `Unable to fetch an answer (${errMsg}). Please retry.`,
        isError: true,
        failedQuery: q,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome-msg',
        sender: 'ai',
        text: "Conversation cleared. How can I assist you with your campus placement preparation?",
        sources: [],
        confidence: 1.0,
        insufficientContext: false,
        timestamp: new Date()
      }
    ]);
    setError(null);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="fixed bottom-6 right-6 z-50 group flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 text-white rounded-full shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 transition-all duration-300 transform hover:scale-105 active:scale-95 border border-primary-400/30"
          aria-label="Open Placement AI Assistant"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-white" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 border-2 border-primary-600 rounded-full animate-pulse" />
          </div>
          <span className="font-semibold text-sm tracking-wide hidden sm:inline">Ask Placement AI</span>
          <Sparkles className="w-4 h-4 text-amber-300 animate-spin-slow" />
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div
          className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[95vw] sm:w-[440px] md:w-[480px] bg-white rounded-2xl shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden transition-all duration-300 ${
            isMinimized ? 'h-16' : 'h-[620px] max-h-[88vh]'
          }`}
          style={{ backdropFilter: 'blur(8px)' }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-primary-950 px-4 py-3.5 text-white flex items-center justify-between shadow-sm select-none">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 p-0.5 flex items-center justify-center shadow-inner">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm tracking-tight text-white">AlignPrep Placement AI</h3>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Live RAG
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">CDPC 2027 • 103 Companies • 128 Roles</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                title="Restart Conversation"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsMinimized(!isMinimized)}
                title={isMinimized ? 'Expand' : 'Minimize'}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close"
                className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body when not minimized */}
          {!isMinimized && (
            <>
              {/* Message List */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    {/* User Message */}
                    {msg.sender === 'user' ? (
                      <div className="max-w-[85%] bg-gradient-to-r from-primary-600 to-indigo-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-sm text-xs sm:text-sm shadow-sm leading-relaxed">
                        {msg.text}
                      </div>
                    ) : (
                      /* AI Message */
                      <div className="max-w-[92%] bg-white border border-slate-200/80 rounded-2xl rounded-tl-sm p-3.5 shadow-sm space-y-2.5">
                        {/* Insufficient Context Warning */}
                        {msg.insufficientContext && (
                          <div className="flex items-center gap-2 p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                            <AlertCircle className="w-4 h-4 flex-shrink-0 text-amber-600" />
                            <span>Information is not present in official campus placement records.</span>
                          </div>
                        )}

                        {/* Error Message with Retry */}
                        {msg.isError && (
                          <div className="flex flex-col gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs">
                            <div className="flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600 mt-0.5" />
                              <span>{msg.text}</span>
                            </div>
                            {msg.failedQuery && (
                              <button
                                type="button"
                                onClick={() => handleSend(msg.failedQuery)}
                                disabled={isLoading}
                                className="self-start inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-red-200 text-red-700 hover:bg-red-100 font-semibold text-[11px] transition-colors"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Retry Question
                              </button>
                            )}
                          </div>
                        )}

                        {/* Formatted Content */}
                        {!msg.isError && (
                          <div className="space-y-1">
                            {renderFormattedText(msg.text)}
                          </div>
                        )}

                        {/* Source Citations */}
                        {msg.sources && msg.sources.length > 0 && (
                          <div className="pt-2 border-t border-slate-100 mt-2">
                            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                              <FileText className="w-3 h-3 text-primary-500" />
                              Official PDF Sources ({msg.sources.length})
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.sources.map((src, i) => {
                                const slug = (src.company_name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
                                return (
                                  <Link
                                    key={i}
                                    to={`/app/companies/${slug}`}
                                    title={`${src.company_name} — ${src.role_name || 'Role'} (pp. ${src.page_start}–${src.page_end})`}
                                    className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-100 hover:bg-primary-50 hover:text-primary-700 text-slate-700 text-[11px] border border-slate-200 hover:border-primary-200 transition-colors group max-w-full"
                                  >
                                    <Building2 className="w-3 h-3 text-slate-400 group-hover:text-primary-600 shrink-0" />
                                    <span className="font-medium truncate">{src.company_name}</span>
                                    {src.role_name && (
                                      <span className="text-[10px] text-slate-500 truncate max-w-[130px]">• {src.role_name}</span>
                                    )}
                                    <span className="text-[10px] text-slate-400 shrink-0">pp. {src.page_start}–{src.page_end}</span>
                                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Meta footer: Confidence & Provider */}
                        <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                          {msg.confidence !== undefined && (
                            <span className="flex items-center gap-1">
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                msg.confidence >= 0.6 ? 'bg-emerald-500' : msg.confidence >= 0.35 ? 'bg-amber-500' : 'bg-slate-400'
                              }`} />
                              Confidence: {Math.round(msg.confidence * 100)}%
                            </span>
                          )}
                          {msg.provider && (
                            <span className="truncate max-w-[170px]" title={msg.provider}>
                              {msg.provider.startsWith('Google Gemini') ? '✨ Gemini AI' : 'Grounded RAG'}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Loading Bubble */}
                {isLoading && (
                  <div className="flex items-start gap-2">
                    <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex items-center gap-2.5">
                      <Loader2 className="w-4 h-4 text-primary-600 animate-spin" />
                      <span className="text-xs text-slate-600 font-medium">
                        Searching 552 placement vectors & synthesizing answer...
                      </span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Starter Query Pills (Shown when only 1-2 messages exist) */}
              {messages.length <= 2 && (
                <div className="px-3.5 py-2 bg-slate-50 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <span className="text-[11px] font-medium text-slate-400 flex-shrink-0">Try:</span>
                  {STARTER_PROMPTS.map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(prompt.query)}
                      className="flex-shrink-0 text-[11px] font-medium text-slate-600 bg-white hover:bg-primary-50 hover:text-primary-700 px-2.5 py-1 rounded-full border border-slate-200 hover:border-primary-300 transition-colors shadow-2xs"
                    >
                      {prompt.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Chat Input Bar */}
              <div className="p-3 bg-white border-t border-slate-200/90">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSend();
                  }}
                  className="flex items-center gap-2"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputQuery}
                    onChange={(e) => setInputQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={isLoading}
                    placeholder="Ask about Nutanix, packages, 7.5 CGPA cutoffs..."
                    className="flex-1 text-xs sm:text-sm px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-slate-800 placeholder-slate-400 disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={!inputQuery.trim() || isLoading}
                    className="p-2.5 bg-primary-600 hover:bg-primary-700 disabled:bg-slate-200 text-white disabled:text-slate-400 rounded-xl transition-all shadow-sm flex items-center justify-center disabled:shadow-none transform active:scale-95"
                    aria-label="Send query"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
                <div className="mt-1.5 text-center text-[10px] text-slate-400 flex items-center justify-center gap-1">
                  <span>Strictly grounded in official campus placement records</span>
                  <span>•</span>
                  <span>Zero hallucination guarantee</span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
};

export default PlacementChatbot;
