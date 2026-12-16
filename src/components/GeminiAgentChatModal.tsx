import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Send,
  Square,
  RotateCcw,
  Globe,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  RefreshCw,
  Compass,
  Lightbulb,
} from 'lucide-react';

export interface AgentSource {
  title: string;
  url: string;
}

export interface AgentChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: AgentSource[];
  searchedQueries?: string[];
  error?: string;
  isStreaming?: boolean;
  statusLabel?: string;
  statusPhase?: 'thinking' | 'searching' | 'writing';
}

export interface AgentAppContext {
  userName: string;
  userPlan: string;
  joinedNests: string[];
  availableNests: string[];
  goals: string[];
  interests: string[];
  hobbies: string[];
}

interface GeminiAgentChatViewProps {
  onBack: () => void;
  appContext: AgentAppContext;
  messages: AgentChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<AgentChatMessage[]>>;
  sessionId: string;
  onResetSession: () => void;
}

const APP_STARTER_PROMPTS = [
  'Which Nests best fit my current goals and interests?',
  'How do Nests, Seeds, and live events work on Cronium?',
];

const GENERAL_STARTER_PROMPTS = [
  "What's trending in AI and tech this week?",
  'Help me brainstorm a creative weekend plan',
];

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches markdown links [label](url), bold **text**, inline code `code`, or bare https URLs
  const tokenRe = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|(https?:\/\/[^\s<>()]+))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3] && isSafeHttpUrl(match[3])) {
      nodes.push(
        <a
          key={`link-${keyIdx++}`}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#4F46E5] dark:text-[#93C5FD] underline decoration-[#4F46E5]/40 underline-offset-2 hover:text-[#4338CA] dark:hover:text-[#BFDBFE] font-medium break-words"
        >
          {match[2]}
        </a>
      );
    } else if (match[4]) {
      nodes.push(
        <strong key={`bold-${keyIdx++}`} className="font-semibold text-slate-900 dark:text-white">
          {match[4]}
        </strong>
      );
    } else if (match[5]) {
      nodes.push(
        <code
          key={`code-${keyIdx++}`}
          className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[#4F46E5] dark:text-[#C4B5FD] text-[12.5px] font-mono break-words"
        >
          {match[5]}
        </code>
      );
    } else if (match[6]) {
      const cleanedUrl = match[6].replace(/[.,;:!?]+$/, '');
      const trailingPunct = match[6].slice(cleanedUrl.length);
      if (isSafeHttpUrl(cleanedUrl)) {
        nodes.push(
          <React.Fragment key={`url-${keyIdx++}`}>
            <a
              href={cleanedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#4F46E5] dark:text-[#93C5FD] underline decoration-[#4F46E5]/40 underline-offset-2 break-all"
            >
              {cleanedUrl}
            </a>
            {trailingPunct}
          </React.Fragment>
        );
      } else {
        nodes.push(match[6]);
      }
    }

    lastIndex = tokenRe.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

const FormattedMessageText: React.FC<{ text: string }> = React.memo(({ text }) => {
  const blocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-[14px] leading-[1.58] text-slate-800 dark:text-slate-100 break-words">
      {blocks.map((block, blockIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          return (
            <pre
              key={`pre-${blockIdx}`}
              className="p-3 rounded-xl bg-slate-900 dark:bg-slate-950 text-slate-100 text-[12.5px] leading-relaxed font-mono overflow-x-auto border border-slate-800"
            >
              <code>{inner.trimEnd()}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        const elements: React.ReactNode[] = [];
        let listItems: { ordered: boolean; text: string }[] = [];

        const flushList = (keyPrefix: string) => {
          if (listItems.length === 0) return;
          const isOrdered = listItems[0].ordered;
          const ListTag = isOrdered ? 'ol' : 'ul';
          elements.push(
            <ListTag
              key={keyPrefix}
              className={`space-y-1.5 pl-4 ${isOrdered ? 'list-decimal' : 'list-disc'} marker:text-[#6366F1] dark:marker:text-[#818CF8]`}
            >
              {listItems.map((item, idx) => (
                <li key={idx} className="pl-0.5">
                  {renderInlineFormatting(item.text)}
                </li>
              ))}
            </ListTag>
          );
          listItems = [];
        };

        lines.forEach((rawLine, lineIdx) => {
          const line = rawLine.trimEnd();
          const trimmed = line.trim();

          if (!trimmed) {
            flushList(`list-${blockIdx}-${lineIdx}`);
            return;
          }

          const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
          if (headingMatch) {
            flushList(`list-${blockIdx}-${lineIdx}`);
            elements.push(
              <p
                key={`h-${blockIdx}-${lineIdx}`}
                className="font-bold text-[14.5px] text-slate-900 dark:text-white pt-1"
              >
                {renderInlineFormatting(headingMatch[1])}
              </p>
            );
            return;
          }

          const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
          if (bulletMatch) {
            if (listItems.length > 0 && listItems[0].ordered) {
              flushList(`list-switch-${blockIdx}-${lineIdx}`);
            }
            listItems.push({ ordered: false, text: bulletMatch[1] });
            return;
          }

          const orderedMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
          if (orderedMatch) {
            if (listItems.length > 0 && !listItems[0].ordered) {
              flushList(`list-switch-${blockIdx}-${lineIdx}`);
            }
            listItems.push({ ordered: true, text: orderedMatch[1] });
            return;
          }

          flushList(`list-${blockIdx}-${lineIdx}`);
          elements.push(
            <p key={`p-${blockIdx}-${lineIdx}`}>{renderInlineFormatting(trimmed)}</p>
          );
        });

        flushList(`list-end-${blockIdx}`);
        return <React.Fragment key={`blk-${blockIdx}`}>{elements}</React.Fragment>;
      })}
    </div>
  );
});

export const GeminiAgentChatView: React.FC<GeminiAgentChatViewProps> = ({
  onBack,
  appContext,
  messages,
  setMessages,
  sessionId,
  onResetSession,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    scrollToBottom(messages.length <= 2 ? 'auto' : 'smooth');
  }, [messages, scrollToBottom]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Auto-resize composer textarea cleanly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [inputValue]);

  const handleStopStreaming = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsSending(false);
    setMessages((prev) =>
      prev.map((m) =>
        m.isStreaming
          ? {
              ...m,
              isStreaming: false,
              statusLabel: undefined,
              statusPhase: undefined,
              text: m.text || 'Response stopped.',
            }
          : m
      )
    );
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const sendMessage = useCallback(
    async (rawPrompt: string) => {
      const trimmed = rawPrompt.trim();
      if (!trimmed || isSending) return;

      const userMsgId = `user-${Date.now()}`;
      const assistantMsgId = `assistant-${Date.now() + 1}`;

      const priorHistory = messages
        .filter((m) => !m.error && !m.isStreaming && m.text.trim())
        .slice(-14)
        .map((m) => ({ role: m.role, text: m.text }));

      setInputValue('');
      setIsSending(true);

      setMessages((prev) => [
        ...prev,
        { id: userMsgId, role: 'user', text: trimmed },
        {
          id: assistantMsgId,
          role: 'assistant',
          text: '',
          isStreaming: true,
          statusPhase: 'thinking',
          statusLabel: 'Connecting to Gemini...',
        },
      ]);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const response = await fetch('/api/ai/agent-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            message: trimmed,
            history: priorHistory,
            appContext,
          }),
          signal: controller.signal,
        });

        const contentType = response.headers.get('content-type') || '';

        if (!response.ok || !contentType.includes('text/event-stream')) {
          let errorText = `Request failed (${response.status}).`;
          try {
            const errJson = await response.json();
            if (typeof errJson?.error === 'string' && errJson.error.trim()) {
              errorText = errJson.error.trim();
            }
          } catch {
            // Keep default message
          }
          throw new Error(errorText);
        }

        const reader = response.body?.getReader();
        if (!reader) {
          throw new Error('Could not read streaming response from Gemini agent.');
        }

        const decoder = new TextDecoder();
        let buffer = '';
        let receivedText = '';
        let finalSources: AgentSource[] = [];
        let finalQueries: string[] = [];

        const processLine = (line: string) => {
          if (!line.startsWith('data:')) return;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) return;

          let parsed: Record<string, unknown>;
          try {
            parsed = JSON.parse(jsonStr);
          } catch {
            return;
          }

          if (parsed.type === 'status') {
            const phase =
              parsed.phase === 'searching'
                ? 'searching'
                : parsed.phase === 'thinking'
                ? 'thinking'
                : 'writing';
            const label =
              typeof parsed.label === 'string' && parsed.label
                ? parsed.label
                : phase === 'searching'
                ? 'Searching the web...'
                : 'Thinking...';
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, statusPhase: phase, statusLabel: label }
                  : m
              )
            );
          } else if (parsed.type === 'delta' && typeof parsed.text === 'string') {
            receivedText += parsed.text;
            const snapshot = receivedText;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      text: snapshot,
                      statusPhase: 'writing',
                      statusLabel: undefined,
                    }
                  : m
              )
            );
          } else if (parsed.type === 'done') {
            if (Array.isArray(parsed.sources)) {
              finalSources = parsed.sources.filter(
                (s): s is AgentSource =>
                  Boolean(
                    s &&
                      typeof s === 'object' &&
                      typeof (s as AgentSource).url === 'string' &&
                      isSafeHttpUrl((s as AgentSource).url)
                  )
              );
            }
            if (Array.isArray(parsed.searchedQueries)) {
              finalQueries = parsed.searchedQueries.filter(
                (q): q is string => typeof q === 'string' && Boolean(q.trim())
              );
            }
          } else if (parsed.type === 'error') {
            const msg =
              typeof parsed.message === 'string' && parsed.message
                ? parsed.message
                : 'Gemini agent returned an error.';
            throw new Error(msg);
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split('\n\n');
          buffer = parts.pop() || '';
          for (const part of parts) {
            const lines = part.split('\n');
            for (const line of lines) {
              processLine(line);
            }
          }
        }

        if (buffer.trim()) {
          for (const line of buffer.split('\n')) {
            processLine(line);
          }
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  text:
                    receivedText.trim() ||
                    'I could not generate a response for that prompt. Please try phrasing it differently.',
                  sources: finalSources.length > 0 ? finalSources : undefined,
                  searchedQueries: finalQueries.length > 0 ? finalQueries : undefined,
                  isStreaming: false,
                  statusLabel: undefined,
                  statusPhase: undefined,
                }
              : m
          )
        );
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Unable to connect to the Gemini assistant right now.';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  statusLabel: undefined,
                  statusPhase: undefined,
                  error: message,
                }
              : m
          )
        );
      } finally {
        abortControllerRef.current = null;
        setIsSending(false);
      }
    },
    [appContext, isSending, messages, sessionId, setMessages]
  );

  const handleRetryLast = (failedAssistantId: string) => {
    const idx = messages.findIndex((m) => m.id === failedAssistantId);
    if (idx <= 0) return;
    const prevUser = messages[idx - 1];
    if (!prevUser || prevUser.role !== 'user') return;
    const promptToRetry = prevUser.text;
    setMessages((prev) => prev.filter((m) => m.id !== failedAssistantId && m.id !== prevUser.id));
    setTimeout(() => {
      void sendMessage(promptToRetry);
    }, 0);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    void sendMessage(inputValue);
  };

  const handleNewChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsSending(false);
    setInputValue('');
    onResetSession();
  };

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 bg-[#F7F9FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="px-3.5 py-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            aria-label="Back to Home"
            title="Back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#38BDF8] shadow-[0_4px_14px_rgba(79,70,229,0.35)] flex items-center justify-center text-white shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>

          <div className="min-w-0 text-left">
            <h1 className="text-[16px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate font-display">
              Cronium AI
            </h1>
            <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 truncate">
              Gemini agent · App &amp; web assistant
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleNewChat}
            className="px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[12px] font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            title="Start a new chat"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        )}
      </div>

      {/* Scrollable Chat Transcript */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto px-3.5 py-4 space-y-4"
      >
        {messages.length === 0 ? (
          <div className="max-w-md mx-auto pt-3 pb-4 flex flex-col items-center text-center space-y-5">
            <div className="space-y-2.5 flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#38BDF8] shadow-[0_8px_28px_rgba(79,70,229,0.38)] flex items-center justify-center text-white">
                <Sparkles className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-[20px] font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
                  Ask me anything, {appContext.userName}
                </h2>
                <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1 max-w-[300px] mx-auto leading-relaxed">
                  Get help with Cronium Nests, events, and posts — or ask any general question with live web search.
                </p>
              </div>
            </div>

            {/* Starter Prompts: App-Relevant */}
            <div className="w-full space-y-2 text-left">
              <p className="px-1 text-[11.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#4F46E5] dark:text-[#818CF8]" />
                <span>About Cronium</span>
              </p>
              <div className="space-y-2">
                {APP_STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="w-full text-left px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 hover:border-[#6366F1]/60 dark:hover:border-[#6366F1]/60 shadow-2xs text-[13.5px] font-medium text-slate-700 dark:text-slate-200 transition-all active:scale-[0.99] cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Starter Prompts: General / Off-App */}
            <div className="w-full space-y-2 text-left">
              <p className="px-1 text-[11.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-[#0EA5E9] dark:text-[#38BDF8]" />
                <span>Beyond the App</span>
              </p>
              <div className="space-y-2">
                {GENERAL_STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="w-full text-left px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 hover:border-[#0EA5E9]/60 dark:hover:border-[#38BDF8]/60 shadow-2xs text-[13.5px] font-medium text-slate-700 dark:text-slate-200 transition-all active:scale-[0.99] cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-lg mx-auto space-y-4 pb-2">
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] px-4 py-2.5 rounded-[20px] rounded-br-md bg-gradient-to-r from-[#5B3CF5] to-[#4F46E5] text-white text-[14px] leading-relaxed shadow-xs whitespace-pre-wrap break-words text-left">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#38BDF8] flex items-center justify-center text-white shrink-0 mt-0.5 shadow-2xs">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-2 text-left">
                    <div className="px-3.5 py-3 rounded-[20px] rounded-tl-md bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800 shadow-2xs space-y-2.5">
                      {/* Dynamic live agent status indicator */}
                      {msg.isStreaming && msg.statusLabel && (
                        <div className="flex items-center gap-2 text-[12.5px] font-medium text-[#4F46E5] dark:text-[#93C5FD]">
                          {msg.statusPhase === 'searching' ? (
                            <Globe className="w-3.5 h-3.5 animate-spin shrink-0" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5 animate-pulse shrink-0" />
                          )}
                          <span className="truncate">{msg.statusLabel}</span>
                        </div>
                      )}

                      {/* Error state */}
                      {msg.error ? (
                        <div className="space-y-2.5">
                          <div className="flex items-start gap-2 text-[13px] text-rose-600 dark:text-rose-400">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{msg.error}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRetryLast(msg.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[12px] font-semibold transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Retry</span>
                          </button>
                        </div>
                      ) : (
                        <>
                          {msg.text ? (
                            <FormattedMessageText text={msg.text} />
                          ) : msg.isStreaming ? (
                            <div className="flex items-center gap-1 py-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#6366F1] animate-bounce [animation-delay:-0.2s]" />
                              <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-bounce [animation-delay:-0.1s]" />
                              <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-bounce" />
                            </div>
                          ) : null}

                          {/* Grounded web citations from Google Search */}
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                                <Globe className="w-3 h-3" />
                                <span>Sources</span>
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {msg.sources.map((src) => (
                                  <a
                                    key={src.url}
                                    href={src.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 max-w-full px-2.5 py-1 rounded-full bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-[11.5px] font-medium text-slate-700 dark:text-slate-200 transition-colors"
                                  >
                                    <span className="truncate max-w-[180px]">{src.title}</span>
                                    <ExternalLink className="w-3 h-3 shrink-0 text-slate-400" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Subtle copy button after completion */}
                    {!msg.isStreaming && !msg.error && msg.text && (
                      <div className="flex items-center gap-2 pl-1">
                        <button
                          type="button"
                          onClick={() => void handleCopyMessage(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-500" />
                              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Input Composer */}
      <div className="px-3.5 pt-2.5 pb-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 shrink-0">
        <form
          onSubmit={handleSubmit}
          className="max-w-lg mx-auto flex items-end gap-2 bg-[#F4F6FA] dark:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/80 rounded-[22px] pl-3.5 pr-1.5 py-1.5 focus-within:border-[#6366F1] focus-within:ring-3 focus-within:ring-[#6366F1]/15 transition-all"
        >
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Ask about Cronium or anything else..."
            rows={1}
            disabled={isSending}
            className="flex-1 bg-transparent resize-none py-1.5 text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none leading-relaxed max-h-[120px] disabled:opacity-60"
          />

          {isSending ? (
            <button
              type="button"
              onClick={handleStopStreaming}
              className="w-9 h-9 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
              aria-label="Stop response"
              title="Stop response"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#38BDF8] text-white flex items-center justify-center shrink-0 shadow-xs transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              aria-label="Send message"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
