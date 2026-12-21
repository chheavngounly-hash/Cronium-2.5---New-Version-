import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Send,
  Square,
  Globe,
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  RefreshCw,
  Compass,
  Lightbulb,
  Menu,
  Plus,
  Image as ImageIcon,
  Video as VideoIcon,
  FileText,
  X,
  Trash2,
  MessageSquare,
  SquarePen,
  CornerDownRight,
  FolderKanban,
  Puzzle,
  ChevronDown,
  ChevronRight,
  Code2,
  PenTool,
  Quote,
} from 'lucide-react';

export interface AgentSource {
  title: string;
  url: string;
}

export interface AgentAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  kind: 'image' | 'video' | 'file';
  previewUrl?: string;
  dataBase64?: string;
  textContent?: string;
}

export interface AgentQuotedContext {
  text: string;
  label?: string;
  sourceMessageId?: string;
}

export interface AgentChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  quotedContext?: AgentQuotedContext;
  attachments?: AgentAttachment[];
  sources?: AgentSource[];
  searchedQueries?: string[];
  followUps?: string[];
  error?: string;
  isStreaming?: boolean;
  statusLabel?: string;
  statusPhase?: 'thinking' | 'searching' | 'writing';
}

export interface AgentChatSession {
  id: string;
  title: string;
  updatedAt: number;
  messages: AgentChatMessage[];
}

interface AgentProject {
  id: string;
  name: string;
  instructions: string;
}

interface AgentPluginDefinition {
  id: string;
  name: string;
  description: string;
  icon: 'globe' | 'code' | 'pen' | 'compass';
}

const PROJECTS_STORAGE_KEY = 'cronium_ai_projects_v1';
const ACTIVE_PROJECT_STORAGE_KEY = 'cronium_ai_active_project_v1';
const PLUGINS_STORAGE_KEY = 'cronium_ai_plugins_v1';

const DEFAULT_PROJECTS: AgentProject[] = [
  {
    id: 'proj-community-growth',
    name: 'Cronium Community Growth',
    instructions: 'Brainstorm engaging Nest topics, Seeds posts, and live workshop formats.',
  },
  {
    id: 'proj-skill-sprints',
    name: 'Learning & Skill Sprints',
    instructions: 'Break down technical concepts into clear study steps, summaries, and practice drills.',
  },
  {
    id: 'proj-creative-lab',
    name: 'Weekend Creative Lab',
    instructions: 'Prototype side projects, creative workflows, and quick build plans.',
  },
];

const AGENT_PLUGINS: AgentPluginDefinition[] = [
  {
    id: 'web-search',
    name: 'Web Search',
    description: 'Live web grounding & cited links',
    icon: 'globe',
  },
  {
    id: 'code-helper',
    name: 'Code & Tech Helper',
    description: 'Clean snippets, debugging & architecture',
    icon: 'code',
  },
  {
    id: 'writing-coach',
    name: 'Writing Coach',
    description: 'Post drafts, sharper copy & tone polish',
    icon: 'pen',
  },
  {
    id: 'nest-advisor',
    name: 'Cronium Nest Advisor',
    description: 'Tailored Nest, Seed & event guidance',
    icon: 'compass',
  },
];

const DEFAULT_ENABLED_PLUGINS = ['web-search', 'nest-advisor'];

function loadStoredProjects(): AgentProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROJECTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_PROJECTS;
    const valid = parsed.filter(
      (item): item is AgentProject =>
        Boolean(item && typeof item === 'object' && typeof item.id === 'string' && typeof item.name === 'string')
    );
    return valid.length > 0 ? valid.slice(0, 20) : DEFAULT_PROJECTS;
  } catch {
    return DEFAULT_PROJECTS;
  }
}

function loadStoredActiveProjectId(): string | null {
  try {
    const raw = localStorage.getItem(ACTIVE_PROJECT_STORAGE_KEY);
    return raw && raw.trim() ? raw.trim() : null;
  } catch {
    return null;
  }
}

function loadStoredEnabledPlugins(): string[] {
  try {
    const raw = localStorage.getItem(PLUGINS_STORAGE_KEY);
    if (!raw) return DEFAULT_ENABLED_PLUGINS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_ENABLED_PLUGINS;
    const allowed = new Set(AGENT_PLUGINS.map((p) => p.id));
    return parsed.filter((id): id is string => typeof id === 'string' && allowed.has(id));
  } catch {
    return DEFAULT_ENABLED_PLUGINS;
  }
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
  chatSessions: AgentChatSession[];
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
}

const APP_STARTER_PROMPTS = [
  'Which Nests best fit my current goals and interests?',
  'How do Nests, Seeds, and live events work on Cronium?',
];

const GENERAL_STARTER_PROMPTS = [
  "What's trending in AI and tech this week?",
  'Help me brainstorm a creative weekend plan',
];

const MAX_ATTACHMENTS_PER_MESSAGE = 4;
const MAX_ATTACHMENT_BYTES = 12 * 1024 * 1024; // 12MB per file

const TEXT_FILE_EXT_RE =
  /\.(txt|md|markdown|csv|tsv|json|js|jsx|ts|tsx|py|rb|go|rs|java|c|cpp|h|hpp|cs|php|html|htm|css|scss|xml|yaml|yml|toml|ini|env|sql|sh|bash|zsh|log)$/i;

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatSessionTimestamp(ts: number): string {
  const diffMs = Date.now() - ts;
  if (diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  try {
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return 'Earlier';
  }
}

function stripAnyFollowUpMarkers(text: string): string {
  const idx = text.indexOf('<<<FOLLOW_UPS>>>');
  return idx === -1 ? text : text.slice(0, idx).trimEnd();
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read text file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read text file.'));
    reader.readAsText(file);
  });
}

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

interface ParsedResponseSection {
  id: string;
  label: string;
  rawText: string;
  kind: 'code' | 'heading-group' | 'paragraph' | 'list-item' | 'list';
  heading?: string;
  code?: string;
  ordered?: boolean;
  paragraphs?: string[];
  listItems?: { ordered: boolean; text: string }[];
}

function deriveSectionLabel(raw: string, fallback: string): string {
  const cleaned = raw
    .replace(/^#{1,3}\s+/, '')
    .replace(/^[-*•]\s+/, '')
    .replace(/^\d+[.)]\s+/, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .trim();
  const colonIdx = cleaned.indexOf(':');
  if (colonIdx > 2 && colonIdx <= 54) {
    return cleaned.slice(0, colonIdx).trim();
  }
  const firstLine = cleaned.split('\n')[0]?.trim() || fallback;
  return firstLine.length > 56 ? `${firstLine.slice(0, 53).trimEnd()}...` : firstLine;
}

function parseResponseSections(rawText: string): ParsedResponseSection[] {
  const safeText = stripAnyFollowUpMarkers(rawText);
  const blocks = safeText.split(/(```[\s\S]*?```)/g);
  const sections: ParsedResponseSection[] = [];
  let pendingHeading: string | null = null;
  let seq = 0;

  const flushPendingHeadingOnly = () => {
    if (!pendingHeading) return;
    sections.push({
      id: `sec-${seq++}`,
      label: deriveSectionLabel(pendingHeading, 'Section'),
      rawText: pendingHeading,
      kind: 'heading-group',
      heading: pendingHeading,
    });
    pendingHeading = null;
  };

  blocks.forEach((block) => {
    if (block.startsWith('```') && block.endsWith('```')) {
      const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '').trimEnd();
      const heading = pendingHeading;
      pendingHeading = null;
      sections.push({
        id: `sec-${seq++}`,
        label: heading ? deriveSectionLabel(heading, 'Code snippet') : 'Code snippet',
        rawText: heading ? `${heading}\n${block}` : block,
        kind: 'code',
        heading: heading || undefined,
        code: inner,
      });
      return;
    }

    const lines = block.split('\n');
    let listBuffer: { ordered: boolean; text: string }[] = [];

    const flushListBuffer = () => {
      if (listBuffer.length === 0) return;
      const items = listBuffer;
      listBuffer = [];

      const hasTitledItems = items.length > 1 && items.some((it) => /^\*\*[^*]+\*\*/.test(it.text.trim()));
      if (hasTitledItems && !pendingHeading) {
        items.forEach((item) => {
          sections.push({
            id: `sec-${seq++}`,
            label: deriveSectionLabel(item.text, 'Key point'),
            rawText: item.text.trim(),
            kind: 'list-item',
            ordered: item.ordered,
            listItems: [item],
          });
        });
        return;
      }

      const heading = pendingHeading;
      pendingHeading = null;
      const rawJoined = items
        .map((it, idx) => (it.ordered ? `${idx + 1}. ${it.text}` : `- ${it.text}`))
        .join('\n');

      sections.push({
        id: `sec-${seq++}`,
        label: heading
          ? deriveSectionLabel(heading, 'Section')
          : deriveSectionLabel(items[0].text, 'List section'),
        rawText: heading ? `${heading}\n${rawJoined}` : rawJoined,
        kind: heading ? 'heading-group' : 'list',
        heading: heading || undefined,
        listItems: items,
      });
    };

    lines.forEach((rawLine) => {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        flushListBuffer();
        return;
      }

      const headingMatch = trimmed.match(/^#{1,3}\s+(.+)$/);
      if (headingMatch) {
        flushListBuffer();
        flushPendingHeadingOnly();
        pendingHeading = headingMatch[1].trim();
        return;
      }

      const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (bulletMatch) {
        if (listBuffer.length > 0 && listBuffer[0].ordered) {
          flushListBuffer();
        }
        listBuffer.push({ ordered: false, text: bulletMatch[1] });
        return;
      }

      const orderedMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
      if (orderedMatch) {
        if (listBuffer.length > 0 && !listBuffer[0].ordered) {
          flushListBuffer();
        }
        listBuffer.push({ ordered: true, text: orderedMatch[1] });
        return;
      }

      flushListBuffer();
      const heading = pendingHeading;
      pendingHeading = null;
      sections.push({
        id: `sec-${seq++}`,
        label: heading ? deriveSectionLabel(heading, 'Section') : deriveSectionLabel(trimmed, 'Paragraph'),
        rawText: heading ? `${heading}\n${trimmed}` : trimmed,
        kind: heading ? 'heading-group' : 'paragraph',
        heading: heading || undefined,
        paragraphs: [trimmed],
      });
    });

    flushListBuffer();
  });

  flushPendingHeadingOnly();
  return sections;
}

interface FormattedMessageTextProps {
  text: string;
  selectable?: boolean;
  onSelectSection?: (section: { text: string; label: string }) => void;
}

const FormattedMessageText: React.FC<FormattedMessageTextProps> = React.memo(
  ({ text, selectable = false, onSelectSection }) => {
    const sections = parseResponseSections(text);

    return (
      <div className="space-y-2.5 text-[14px] leading-[1.58] text-slate-800 dark:text-slate-100 break-words">
        {sections.map((section) => {
          const content = (
            <div className="space-y-1.5">
              {section.heading && (
                <p className="font-bold text-[14.5px] text-slate-900 dark:text-white">
                  {renderInlineFormatting(section.heading)}
                </p>
              )}

              {section.code !== undefined && (
                <pre className="p-3 rounded-xl bg-slate-900 dark:bg-slate-950 text-slate-100 text-[12.5px] leading-relaxed font-mono overflow-x-auto border border-slate-800">
                  <code>{section.code}</code>
                </pre>
              )}

              {section.paragraphs &&
                section.paragraphs.map((para, pIdx) => (
                  <p key={pIdx}>{renderInlineFormatting(para)}</p>
                ))}

              {section.listItems && section.listItems.length > 0 && (() => {
                const isOrdered = section.listItems[0].ordered;
                const ListTag = isOrdered ? 'ol' : 'ul';
                return (
                  <ListTag
                    className={`space-y-1.5 pl-4 ${
                      isOrdered ? 'list-decimal' : 'list-disc'
                    } marker:text-[#6366F1] dark:marker:text-[#818CF8]`}
                  >
                    {section.listItems.map((item, idx) => (
                      <li key={idx} className="pl-0.5">
                        {renderInlineFormatting(item.text)}
                      </li>
                    ))}
                  </ListTag>
                );
              })()}
            </div>
          );

          if (selectable && onSelectSection) {
            return (
              <button
                key={section.id}
                type="button"
                onClick={() =>
                  onSelectSection({
                    text: section.rawText,
                    label: section.label,
                  })
                }
                className="group w-full text-left rounded-xl p-2.5 border border-dashed border-[#633BF5]/45 hover:border-[#633BF5] bg-[#F8F6FF]/80 hover:bg-[#F3EEFF] dark:bg-indigo-950/35 dark:hover:bg-indigo-950/65 dark:border-indigo-500/45 dark:hover:border-indigo-400 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[11px] font-semibold text-[#5B3CF5] dark:text-[#A5B4FC] truncate">
                    {section.label}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B3CF5] dark:text-[#C4B5FD] shrink-0 whitespace-nowrap">
                    <Quote className="w-3 h-3" />
                    <span>Ask about this</span>
                  </span>
                </div>
                {content}
              </button>
            );
          }

          return <React.Fragment key={section.id}>{content}</React.Fragment>;
        })}
      </div>
    );
  }
);

export const GeminiAgentChatView: React.FC<GeminiAgentChatViewProps> = ({
  onBack,
  appContext,
  messages,
  setMessages,
  sessionId,
  onResetSession,
  chatSessions,
  onSelectSession,
  onDeleteSession,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false);
  const [pendingAttachments, setPendingAttachments] = useState<AgentAttachment[]>([]);
  const [attachmentNotice, setAttachmentNotice] = useState<string | null>(null);

  // Projects & Plugins inside the left drawer
  const [projects, setProjects] = useState<AgentProject[]>(() => loadStoredProjects());
  const [activeProjectId, setActiveProjectId] = useState<string | null>(() =>
    loadStoredActiveProjectId()
  );
  const [enabledPlugins, setEnabledPlugins] = useState<string[]>(() => loadStoredEnabledPlugins());
  const [isProjectsExpanded, setIsProjectsExpanded] = useState(false);
  const [isPluginsExpanded, setIsPluginsExpanded] = useState(false);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectInstructions, setNewProjectInstructions] = useState('');

  // Context section retrieval state
  const [quotedContext, setQuotedContext] = useState<AgentQuotedContext | null>(null);
  const [selectingMessageId, setSelectingMessageId] = useState<string | null>(null);
  const [highlightedSelection, setHighlightedSelection] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const attachMenuContainerRef = useRef<HTMLDivElement>(null);

  const activeProject = projects.find((p) => p.id === activeProjectId) || null;

  useEffect(() => {
    try {
      localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    } catch {
      // ignore quota errors
    }
  }, [projects]);

  useEffect(() => {
    try {
      if (activeProjectId) {
        localStorage.setItem(ACTIVE_PROJECT_STORAGE_KEY, activeProjectId);
      } else {
        localStorage.removeItem(ACTIVE_PROJECT_STORAGE_KEY);
      }
    } catch {
      // ignore quota errors
    }
  }, [activeProjectId]);

  useEffect(() => {
    try {
      localStorage.setItem(PLUGINS_STORAGE_KEY, JSON.stringify(enabledPlugins));
    } catch {
      // ignore quota errors
    }
  }, [enabledPlugins]);

  // Listen for text selection inside the chat transcript so users can ask about any highlighted excerpt
  useEffect(() => {
    const handleSelectionChange = () => {
      const sel = window.getSelection();
      const container = scrollContainerRef.current;
      if (!sel || sel.isCollapsed || !container) {
        setHighlightedSelection(null);
        return;
      }
      const anchorInContainer = sel.anchorNode ? container.contains(sel.anchorNode) : false;
      const focusInContainer = sel.focusNode ? container.contains(sel.focusNode) : false;
      if (!anchorInContainer || !focusInContainer) {
        setHighlightedSelection(null);
        return;
      }
      const text = sel.toString().replace(/\s+/g, ' ').trim();
      if (text.length >= 6) {
        setHighlightedSelection(text.slice(0, 1400));
      } else {
        setHighlightedSelection(null);
      }
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, []);

  const handleTogglePlugin = (pluginId: string) => {
    setEnabledPlugins((prev) =>
      prev.includes(pluginId) ? prev.filter((id) => id !== pluginId) : [...prev, pluginId]
    );
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newProjectName.trim().slice(0, 60);
    if (!cleanName) return;
    const created: AgentProject = {
      id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      instructions: newProjectInstructions.trim().slice(0, 260),
    };
    setProjects((prev) => [created, ...prev].slice(0, 20));
    setActiveProjectId(created.id);
    setNewProjectName('');
    setNewProjectInstructions('');
    setIsAddingProject(false);
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setActiveProjectId((cur) => (cur === id ? null : cur));
  };

  const handleSelectQuotedSection = (section: { text: string; label?: string }, sourceMessageId?: string) => {
    setQuotedContext({
      text: section.text.trim().slice(0, 2000),
      label: section.label,
      sourceMessageId,
    });
    setSelectingMessageId(null);
    setHighlightedSelection(null);
    window.getSelection()?.removeAllRanges();
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 30);
  };

  const handleTriggerSectionPicker = (msg: AgentChatMessage) => {
    if (selectingMessageId === msg.id) {
      setSelectingMessageId(null);
      return;
    }
    const sections = parseResponseSections(msg.text);
    if (sections.length <= 1) {
      const single = sections[0];
      handleSelectQuotedSection(
        {
          text: single ? single.rawText : stripAnyFollowUpMarkers(msg.text),
          label: single ? single.label : 'Selected response',
        },
        msg.id
      );
      return;
    }
    setSelectingMessageId(msg.id);
  };
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Dismiss attachment popover on outside click or Escape
  useEffect(() => {
    if (!isAttachMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        attachMenuContainerRef.current &&
        !attachMenuContainerRef.current.contains(e.target as Node)
      ) {
        setIsAttachMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAttachMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAttachMenuOpen]);

  // Auto-resize composer textarea cleanly
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [inputValue]);

  const showTransientNotice = useCallback((msg: string) => {
    setAttachmentNotice(msg);
    setTimeout(() => {
      setAttachmentNotice((cur) => (cur === msg ? null : cur));
    }, 3500);
  }, []);

  const handleFilesSelected = async (
    fileList: FileList | null,
    requestedKind: 'image' | 'video' | 'file'
  ) => {
    setIsAttachMenuOpen(false);
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    const remainingSlots = MAX_ATTACHMENTS_PER_MESSAGE - pendingAttachments.length;
    if (remainingSlots <= 0) {
      showTransientNotice(`You can attach up to ${MAX_ATTACHMENTS_PER_MESSAGE} items per message.`);
      return;
    }

    const toProcess = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      showTransientNotice(`Attached the first ${remainingSlots} item(s) (max ${MAX_ATTACHMENTS_PER_MESSAGE} per message).`);
    }

    const processed: AgentAttachment[] = [];

    for (const file of toProcess) {
      if (file.size > MAX_ATTACHMENT_BYTES) {
        showTransientNotice(`"${file.name}" exceeds the 12 MB limit.`);
        continue;
      }

      const inferredMime =
        file.type ||
        (requestedKind === 'image'
          ? 'image/jpeg'
          : requestedKind === 'video'
          ? 'video/mp4'
          : 'application/octet-stream');

      const kind: 'image' | 'video' | 'file' = inferredMime.startsWith('image/')
        ? 'image'
        : inferredMime.startsWith('video/')
        ? 'video'
        : 'file';

      const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      try {
        const isPlainTextFile =
          kind === 'file' &&
          (inferredMime.startsWith('text/') ||
            inferredMime === 'application/json' ||
            inferredMime === 'application/xml' ||
            inferredMime === 'application/javascript' ||
            TEXT_FILE_EXT_RE.test(file.name));

        if (isPlainTextFile) {
          const textContent = (await readFileAsText(file)).slice(0, 24_000);
          processed.push({
            id,
            name: file.name,
            mimeType: inferredMime === 'application/octet-stream' ? 'text/plain' : inferredMime,
            size: file.size,
            kind: 'file',
            textContent,
          });
        } else {
          const dataUrl = await readFileAsDataUrl(file);
          const commaIdx = dataUrl.indexOf(',');
          const dataBase64 = commaIdx !== -1 ? dataUrl.slice(commaIdx + 1) : dataUrl;
          const previewUrl = kind === 'image' || kind === 'video' ? dataUrl : undefined;
          processed.push({
            id,
            name: file.name,
            mimeType: inferredMime,
            size: file.size,
            kind,
            previewUrl,
            dataBase64,
          });
        }
      } catch {
        showTransientNotice(`Could not read "${file.name}".`);
      }
    }

    if (processed.length > 0) {
      setPendingAttachments((prev) => [...prev, ...processed].slice(0, MAX_ATTACHMENTS_PER_MESSAGE));
    }
  };

  const removePendingAttachment = (id: string) => {
    setPendingAttachments((prev) => prev.filter((item) => item.id !== id));
  };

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
      await navigator.clipboard.writeText(stripAnyFollowUpMarkers(text));
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const sendMessage = useCallback(
    async (
      rawPrompt: string,
      explicitAttachments?: AgentAttachment[],
      explicitQuotedContext?: AgentQuotedContext | null
    ) => {
      const trimmed = rawPrompt.trim();
      const attachmentsToSend =
        explicitAttachments !== undefined ? explicitAttachments : pendingAttachments;
      const quotedToSend =
        explicitQuotedContext !== undefined ? explicitQuotedContext : quotedContext;

      if ((!trimmed && attachmentsToSend.length === 0) || isSending) return;

      const userMsgId = `user-${Date.now()}`;
      const assistantMsgId = `assistant-${Date.now() + 1}`;

      const priorHistory = messages
        .filter((m) => !m.error && !m.isStreaming && (m.text.trim() || (m.attachments?.length ?? 0) > 0))
        .slice(-14)
        .map((m) => ({
          role: m.role,
          text:
            (m.quotedContext
              ? `[Quoted context: "${m.quotedContext.text.slice(0, 300)}"]\n`
              : '') +
            (m.text.trim() ||
              (m.attachments?.length
                ? `[Attached: ${m.attachments.map((a) => a.name).join(', ')}]`
                : '')),
        }))
        .filter((m) => Boolean(m.text));

      setInputValue('');
      if (explicitAttachments === undefined) {
        setPendingAttachments([]);
      }
      if (explicitQuotedContext === undefined) {
        setQuotedContext(null);
      }
      setSelectingMessageId(null);
      setHighlightedSelection(null);
      setIsAttachMenuOpen(false);
      setIsSending(true);

      setMessages((prev) => [
        ...prev,
        {
          id: userMsgId,
          role: 'user',
          text: trimmed,
          quotedContext: quotedToSend || undefined,
          attachments: attachmentsToSend.length > 0 ? attachmentsToSend : undefined,
        },
        {
          id: assistantMsgId,
          role: 'assistant',
          text: '',
          isStreaming: true,
          statusPhase: 'thinking',
          statusLabel:
            attachmentsToSend.length > 0
              ? 'Analyzing attachments...'
              : quotedToSend
              ? 'Analyzing selected section...'
              : 'Connecting to Gemini...',
        },
      ]);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const payloadAttachments = attachmentsToSend.map((att) => ({
          name: att.name,
          mimeType: att.mimeType,
          kind: att.kind,
          dataBase64: att.dataBase64,
          textContent: att.textContent,
        }));

        const response = await fetch('/api/ai/agent-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            message: trimmed,
            quotedContext: quotedToSend
              ? { text: quotedToSend.text, label: quotedToSend.label }
              : undefined,
            activeProject: activeProject
              ? { name: activeProject.name, instructions: activeProject.instructions }
              : undefined,
            enabledPlugins,
            attachments: payloadAttachments.length > 0 ? payloadAttachments : undefined,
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
        let finalFollowUps: string[] = [];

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
            const snapshot = stripAnyFollowUpMarkers(receivedText);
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
            if (Array.isArray(parsed.followUps)) {
              finalFollowUps = parsed.followUps
                .filter((q): q is string => typeof q === 'string' && Boolean(q.trim()))
                .map((q) => q.trim())
                .slice(0, 2);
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

        const cleanedFinalText = stripAnyFollowUpMarkers(receivedText).trim();
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  text:
                    cleanedFinalText ||
                    'I could not generate a response for that prompt. Please try phrasing it differently.',
                  sources: finalSources.length > 0 ? finalSources : undefined,
                  searchedQueries: finalQueries.length > 0 ? finalQueries : undefined,
                  followUps: finalFollowUps.length > 0 ? finalFollowUps : undefined,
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
    [
      activeProject,
      appContext,
      enabledPlugins,
      isSending,
      messages,
      pendingAttachments,
      quotedContext,
      sessionId,
      setMessages,
    ]
  );

  const handleRetryLast = (failedAssistantId: string) => {
    const idx = messages.findIndex((m) => m.id === failedAssistantId);
    if (idx <= 0) return;
    const prevUser = messages[idx - 1];
    if (!prevUser || prevUser.role !== 'user') return;
    const promptToRetry = prevUser.text;
    const attachmentsToRetry = prevUser.attachments || [];
    const quotedToRetry = prevUser.quotedContext || null;
    setMessages((prev) => prev.filter((m) => m.id !== failedAssistantId && m.id !== prevUser.id));
    setTimeout(() => {
      void sendMessage(promptToRetry, attachmentsToRetry, quotedToRetry);
    }, 0);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    void sendMessage(inputValue);
  };

  const handleStartNewChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsSending(false);
    setInputValue('');
    setPendingAttachments([]);
    setQuotedContext(null);
    setSelectingMessageId(null);
    setHighlightedSelection(null);
    setIsAttachMenuOpen(false);
    setIsHistoryOpen(false);
    onResetSession();
  };

  const handlePickHistorySession = (targetId: string) => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsSending(false);
    setInputValue('');
    setPendingAttachments([]);
    setQuotedContext(null);
    setSelectingMessageId(null);
    setHighlightedSelection(null);
    setIsAttachMenuOpen(false);
    setIsHistoryOpen(false);
    onSelectSession(targetId);
  };

  const canSubmit = Boolean(inputValue.trim() || pendingAttachments.length > 0);
  const lastAssistantMessageId = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant' && !m.error)?.id;

  return (
    <div className="relative flex flex-col flex-1 h-full min-h-0 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="px-3 py-2.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            aria-label="Back to Home"
            title="Back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#633BF5] via-[#7C3AED] to-[#A855F7] shadow-[0_4px_14px_rgba(99,59,245,0.32)] flex items-center justify-center text-white shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>

          <div className="min-w-0 text-left pl-0.5">
            <h1 className="text-[16px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate font-display">
              Cronium AI
            </h1>
            <p className="text-[11.5px] font-medium text-slate-500 dark:text-slate-400 truncate">
              Gemini agent · App &amp; web assistant
            </p>
          </div>
        </div>
      </div>

      {/* Sub-bar: Three Horizontal Bars directly below the Back Arrow */}
      <div className="px-3 py-1.5 bg-white/95 dark:bg-slate-950/95 border-b border-slate-100 dark:border-slate-800/70 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setIsHistoryOpen(true)}
          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          aria-label="Open projects, plugins, and chat history"
          title="Projects, Plugins & History"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0 text-[12px] text-slate-500 dark:text-slate-400">
          {activeProject && (
            <div className="flex items-center gap-1 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setIsProjectsExpanded(true);
                  setIsHistoryOpen(true);
                }}
                className="inline-flex items-center gap-1 min-w-0 font-medium text-[#5B3CF5] dark:text-[#C4B5FD] hover:underline cursor-pointer"
                title={`Active project: ${activeProject.name}`}
              >
                <FolderKanban className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-[140px]">{activeProject.name}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveProjectId(null)}
                className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
                aria-label="Clear active project"
                title="Clear active project"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {activeProject && enabledPlugins.length > 0 && <span aria-hidden="true">·</span>}

          {enabledPlugins.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setIsPluginsExpanded(true);
                setIsHistoryOpen(true);
              }}
              className="inline-flex items-center gap-1 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Puzzle className="w-3.5 h-3.5 shrink-0" />
              <span>
                {enabledPlugins.length} {enabledPlugins.length === 1 ? 'plugin' : 'plugins'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Left Slide-Over Drawer: New Chat, Projects Bar, Plugins Bar, and Chat History */}
      {isHistoryOpen && (
        <div
          className="absolute inset-0 z-30 flex bg-slate-950/35 backdrop-blur-[1px] animate-in fade-in duration-150"
          onClick={() => setIsHistoryOpen(false)}
        >
          <aside
            className="w-[300px] max-w-[86%] h-full bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 shadow-[12px_0_32px_-12px_rgba(15,23,42,0.28)] flex flex-col animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
            aria-label="Workspace, projects, plugins, and chat history"
          >
            <div className="px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-[#633BF5] dark:text-[#818CF8] shrink-0" />
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white truncate">
                  Cronium AI
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
              <button
                type="button"
                onClick={handleStartNewChat}
                className="w-full py-2.5 px-3.5 rounded-xl bg-gradient-to-r from-[#5B3CF5] to-[#6B3BF6] hover:from-[#5233E6] hover:to-[#6030E8] text-white text-[13px] font-semibold flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.99] cursor-pointer"
              >
                <SquarePen className="w-4 h-4" />
                <span>New Chat</span>
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-2">
              {/* Projects Bar */}
              <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsProjectsExpanded((prev) => !prev)}
                  className="w-full px-3 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                  aria-expanded={isProjectsExpanded}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FolderKanban className="w-4 h-4 text-[#633BF5] dark:text-[#818CF8] shrink-0" />
                    <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white truncate">
                      Projects
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 text-[11.5px] text-slate-500 dark:text-slate-400">
                    <span className="truncate max-w-[96px]">
                      {activeProject ? activeProject.name : `${projects.length}`}
                    </span>
                    {isProjectsExpanded ? (
                      <ChevronDown className="w-4 h-4 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    )}
                  </div>
                </button>

                {isProjectsExpanded && (
                  <div className="px-2 pb-2.5 pt-1 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5 bg-white dark:bg-slate-900/70">
                    {projects.map((proj) => {
                      const isSelected = proj.id === activeProjectId;
                      return (
                        <div
                          key={proj.id}
                          className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 transition-colors ${
                            isSelected
                              ? 'bg-[#F5F2FF] dark:bg-indigo-950/60 border border-[#DDD0FF]/80 dark:border-indigo-800/80'
                              : 'hover:bg-slate-100/80 dark:hover:bg-slate-800/60 border border-transparent'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setActiveProjectId((cur) => (cur === proj.id ? null : proj.id));
                            }}
                            className="flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-1.5">
                              <p
                                className={`text-[12.5px] font-semibold truncate ${
                                  isSelected
                                    ? 'text-[#4F46E5] dark:text-[#C4B5FD]'
                                    : 'text-slate-800 dark:text-slate-100'
                                }`}
                              >
                                {proj.name}
                              </p>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 text-[#5B3CF5] dark:text-[#A5B4FC] shrink-0" />
                              )}
                            </div>
                            {proj.instructions && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                {proj.instructions}
                              </p>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj.id)}
                            className="w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer shrink-0"
                            aria-label={`Delete project ${proj.name}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}

                    {isAddingProject ? (
                      <form onSubmit={handleCreateProject} className="pt-1 space-y-1.5">
                        <input
                          type="text"
                          value={newProjectName}
                          onChange={(e) => setNewProjectName(e.target.value)}
                          placeholder="Project name..."
                          maxLength={60}
                          autoFocus
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[12.5px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#6366F1]"
                        />
                        <input
                          type="text"
                          value={newProjectInstructions}
                          onChange={(e) => setNewProjectInstructions(e.target.value)}
                          placeholder="Optional focus or instructions..."
                          maxLength={200}
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[12px] text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-[#6366F1]"
                        />
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingProject(false);
                              setNewProjectName('');
                              setNewProjectInstructions('');
                            }}
                            className="px-2.5 py-1 rounded-lg text-[11.5px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!newProjectName.trim()}
                            className="px-2.5 py-1 rounded-lg bg-[#5B3CF5] hover:bg-[#5233E6] text-white text-[11.5px] font-semibold disabled:opacity-40 cursor-pointer"
                          >
                            Save
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsAddingProject(true)}
                        className="w-full py-1.5 px-2 rounded-lg text-[12px] font-semibold text-[#5B3CF5] dark:text-[#A5B4FC] hover:bg-[#F5F2FF] dark:hover:bg-indigo-950/50 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New Project</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Plugins Bar */}
              <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsPluginsExpanded((prev) => !prev)}
                  className="w-full px-3 py-2.5 flex items-center justify-between gap-2 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                  aria-expanded={isPluginsExpanded}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Puzzle className="w-4 h-4 text-[#633BF5] dark:text-[#818CF8] shrink-0" />
                    <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white truncate">
                      Plugins
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 text-[11.5px] text-slate-500 dark:text-slate-400">
                    <span>{enabledPlugins.length} on</span>
                    {isPluginsExpanded ? (
                      <ChevronDown className="w-4 h-4 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 shrink-0" />
                    )}
                  </div>
                </button>

                {isPluginsExpanded && (
                  <div className="px-2 pb-2.5 pt-1 border-t border-slate-200/70 dark:border-slate-800 space-y-1 bg-white dark:bg-slate-900/70">
                    {AGENT_PLUGINS.map((plugin) => {
                      const isOn = enabledPlugins.includes(plugin.id);
                      const PluginIcon =
                        plugin.icon === 'globe'
                          ? Globe
                          : plugin.icon === 'code'
                          ? Code2
                          : plugin.icon === 'pen'
                          ? PenTool
                          : Compass;
                      return (
                        <button
                          key={plugin.id}
                          type="button"
                          role="switch"
                          aria-checked={isOn}
                          onClick={() => handleTogglePlugin(plugin.id)}
                          className="w-full px-2 py-2 rounded-lg hover:bg-slate-100/80 dark:hover:bg-slate-800/70 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <PluginIcon
                              className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                                isOn
                                  ? 'text-[#5B3CF5] dark:text-[#A5B4FC]'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            />
                            <div className="min-w-0">
                              <p className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-100 truncate">
                                {plugin.name}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                                {plugin.description}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`w-8 h-4.5 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                              isOn
                                ? 'bg-[#5B3CF5] justify-end'
                                : 'bg-slate-300 dark:bg-slate-700 justify-start'
                            }`}
                          >
                            <span className="w-3.5 h-3.5 rounded-full bg-white shadow-2xs block" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Chat History Section */}
              <div className="pt-2 space-y-1.5">
                <div className="px-2 flex items-center justify-between text-[12px] font-semibold text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                    <span>Chat History</span>
                  </div>
                  {chatSessions.length > 0 && (
                    <span className="tabular-nums">{chatSessions.length}</span>
                  )}
                </div>

                {chatSessions.length === 0 ? (
                  <div className="px-3 py-6 text-center space-y-1">
                    <p className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-200">
                      No chat history yet
                    </p>
                    <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      Your conversations with Cronium AI will automatically appear here.
                    </p>
                  </div>
                ) : (
                  chatSessions.map((session) => {
                    const isActive = session.id === sessionId;
                    const msgCount = session.messages.length;
                    return (
                      <div
                        key={session.id}
                        className={`group flex items-center gap-1.5 rounded-xl px-2.5 py-2 transition-colors ${
                          isActive
                            ? 'bg-[#F5F2FF] dark:bg-indigo-950/60 border border-[#DDD0FF]/80 dark:border-indigo-800/80'
                            : 'hover:bg-slate-100/80 dark:hover:bg-slate-800/70 border border-transparent'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handlePickHistorySession(session.id)}
                          className="flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <p
                            className={`text-[13px] font-semibold truncate leading-snug ${
                              isActive
                                ? 'text-[#4F46E5] dark:text-[#C4B5FD]'
                                : 'text-slate-800 dark:text-slate-100'
                            }`}
                          >
                            {session.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                            {formatSessionTimestamp(session.updatedAt)} · {msgCount}{' '}
                            {msgCount === 1 ? 'message' : 'messages'}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSession(session.id);
                          }}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer shrink-0"
                          aria-label={`Delete conversation ${session.title}`}
                          title="Delete chat"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Scrollable Chat Transcript */}
      <div
        ref={scrollContainerRef}
        className="flex-1 min-h-0 overflow-y-auto px-3.5 py-4 space-y-4"
      >
        {messages.length === 0 ? (
          <div className="max-w-md mx-auto pt-3 pb-4 flex flex-col items-center text-center space-y-5">
            <div className="space-y-2.5 flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#633BF5] via-[#7C3AED] to-[#A855F7] shadow-[0_8px_28px_rgba(99,59,245,0.34)] flex items-center justify-center text-white">
                <Sparkles className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-[20px] font-extrabold tracking-tight text-slate-900 dark:text-white font-display">
                  Ask me anything, {appContext.userName}
                </h2>
                <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1 max-w-[305px] mx-auto leading-relaxed">
                  Get help with Cronium Nests, events, and posts — or share photos, videos, and files to explore any topic.
                </p>
              </div>
            </div>

            {/* Starter Prompts: App-Relevant */}
            <div className="w-full space-y-2 text-left">
              <p className="px-1 text-[11.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#633BF5] dark:text-[#A78BFA]" />
                <span>About Cronium</span>
              </p>
              <div className="space-y-2">
                {APP_STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="w-full text-left px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-[#633BF5]/55 dark:hover:border-[#8B5CF6]/60 shadow-2xs text-[13.5px] font-medium text-slate-700 dark:text-slate-200 transition-all active:scale-[0.99] cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Starter Prompts: General / Off-App */}
            <div className="w-full space-y-2 text-left">
              <p className="px-1 text-[11.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-[#9333EA] dark:text-[#C084FC]" />
                <span>Beyond the App</span>
              </p>
              <div className="space-y-2">
                {GENERAL_STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="w-full text-left px-3.5 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-[#9333EA]/55 dark:hover:border-[#C084FC]/60 shadow-2xs text-[13.5px] font-medium text-slate-700 dark:text-slate-200 transition-all active:scale-[0.99] cursor-pointer"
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
                    <div className="max-w-[85%] space-y-2 flex flex-col items-end">
                      {/* User Message Attachments */}
                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className="flex flex-wrap justify-end gap-2 w-full">
                          {msg.attachments.map((att) => {
                            if (att.kind === 'image' && att.previewUrl) {
                              return (
                                <img
                                  key={att.id}
                                  src={att.previewUrl}
                                  alt={att.name}
                                  className="max-w-[200px] max-h-[180px] rounded-2xl object-cover border border-slate-200/80 dark:border-slate-700 shadow-xs"
                                />
                              );
                            }
                            if (att.kind === 'video' && att.previewUrl) {
                              return (
                                <video
                                  key={att.id}
                                  src={att.previewUrl}
                                  controls
                                  className="max-w-[220px] max-h-[170px] rounded-2xl border border-slate-200/80 dark:border-slate-700 shadow-xs bg-black"
                                />
                              );
                            }
                            return (
                              <div
                                key={att.id}
                                className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-[#EFF3F8] dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 max-w-[240px]"
                              >
                                {att.kind === 'video' ? (
                                  <VideoIcon className="w-4 h-4 text-[#633BF5] dark:text-[#818CF8] shrink-0" />
                                ) : att.kind === 'image' ? (
                                  <ImageIcon className="w-4 h-4 text-[#633BF5] dark:text-[#818CF8] shrink-0" />
                                ) : (
                                  <FileText className="w-4 h-4 text-[#633BF5] dark:text-[#818CF8] shrink-0" />
                                )}
                                <div className="min-w-0 text-left">
                                  <p className="text-[12.5px] font-semibold truncate">{att.name}</p>
                                  <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                                    {formatFileSize(att.size)}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* User Message Retrieved Section Quote */}
                      {msg.quotedContext && (
                        <div className="w-full px-3 py-2 rounded-2xl bg-[#F5F2FF] dark:bg-indigo-950/50 border border-[#DDD0FF]/90 dark:border-indigo-800/80 text-left space-y-0.5">
                          <p className="text-[11px] font-semibold text-[#5B3CF5] dark:text-[#A5B4FC] flex items-center gap-1 truncate">
                            <Quote className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {msg.quotedContext.label || 'Retrieved context'}
                            </span>
                          </p>
                          <p className="text-[12px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug">
                            {msg.quotedContext.text}
                          </p>
                        </div>
                      )}

                      {msg.text && (
                        <div className="px-4 py-2.5 rounded-[20px] rounded-br-md bg-gradient-to-r from-[#5B3CF5] to-[#4F46E5] text-white text-[14px] leading-relaxed shadow-xs whitespace-pre-wrap break-words text-left">
                          {msg.text}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              const showFollowUps =
                !msg.isStreaming &&
                !msg.error &&
                msg.followUps &&
                msg.followUps.length > 0 &&
                msg.id === lastAssistantMessageId;
              const isSelectingThisMsg = selectingMessageId === msg.id;

              return (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#633BF5] via-[#7C3AED] to-[#A855F7] flex items-center justify-center text-white shrink-0 mt-0.5 shadow-2xs">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-2 text-left">
                    <div className="px-3.5 py-3 rounded-[20px] rounded-tl-md bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2.5">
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

                      {isSelectingThisMsg && (
                        <div className="px-2.5 py-1.5 rounded-xl bg-[#F5F2FF] dark:bg-indigo-950/60 border border-[#DDD0FF]/80 dark:border-indigo-800/80 flex items-center justify-between gap-2 text-[12px]">
                          <span className="font-medium text-[#4F46E5] dark:text-[#C4B5FD]">
                            Tap any section below to ask about it
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectingMessageId(null)}
                            className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 font-semibold cursor-pointer shrink-0"
                          >
                            Cancel
                          </button>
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
                            <FormattedMessageText
                              text={msg.text}
                              selectable={isSelectingThisMsg}
                              onSelectSection={(sec) => handleSelectQuotedSection(sec, msg.id)}
                            />
                          ) : msg.isStreaming ? (
                            <div className="flex items-center gap-1 py-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#633BF5] animate-bounce [animation-delay:-0.2s]" />
                              <span className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] animate-bounce [animation-delay:-0.1s]" />
                              <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7] animate-bounce" />
                            </div>
                          ) : null}

                          {/* Grounded web citations from Google Search */}
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-1.5">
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

                    {/* Message Actions: Copy + Ask about section */}
                    {!msg.isStreaming && !msg.error && msg.text && (
                      <div className="flex items-center gap-3.5 pl-1">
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

                        <button
                          type="button"
                          onClick={() => handleTriggerSectionPicker(msg)}
                          className={`inline-flex items-center gap-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                            isSelectingThisMsg
                              ? 'text-[#5B3CF5] dark:text-[#A5B4FC] font-semibold'
                              : 'text-slate-400 hover:text-[#5B3CF5] dark:hover:text-[#A5B4FC]'
                          }`}
                        >
                          <Quote className="w-3 h-3" />
                          <span>{isSelectingThisMsg ? 'Done picking' : 'Ask about section'}</span>
                        </button>
                      </div>
                    )}

                    {/* Topic-related Follow-Up Questions (1 or 2 depending on context) */}
                    {showFollowUps && (
                      <div className="pt-1 space-y-1.5 animate-in fade-in duration-200">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 pl-1">
                          Explore next
                        </p>
                        <div className="flex flex-col gap-1.5">
                          {msg.followUps!.slice(0, 2).map((question, qIdx) => (
                            <button
                              key={`${msg.id}-fu-${qIdx}`}
                              type="button"
                              disabled={isSending}
                              onClick={() => void sendMessage(question, [], null)}
                              className="w-full text-left px-3 py-2 rounded-2xl bg-[#F8F9FC] hover:bg-[#F5F2FF] dark:bg-slate-900 dark:hover:bg-indigo-950/50 border border-slate-200/80 hover:border-[#DDD0FF] dark:border-slate-800 dark:hover:border-indigo-800 text-[12.5px] font-medium text-slate-700 hover:text-[#4F46E5] dark:text-slate-200 dark:hover:text-[#C4B5FD] flex items-start gap-2 transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <CornerDownRight className="w-3.5 h-3.5 mt-0.5 text-[#633BF5] dark:text-[#818CF8] shrink-0" />
                              <span className="leading-snug">{question}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void handleFilesSelected(e.target.files, 'image');
          e.target.value = '';
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void handleFilesSelected(e.target.files, 'video');
          e.target.value = '';
        }}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.py,.html,.css,.xml,.yaml,.yml,.doc,.docx,application/pdf,text/*,*/*"
        multiple
        className="hidden"
        onChange={(e) => {
          void handleFilesSelected(e.target.files, 'file');
          e.target.value = '';
        }}
      />

      {/* Bottom Input Composer */}
      <div className="px-3.5 pt-2.5 pb-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 shrink-0">
        <div className="max-w-lg mx-auto space-y-2">
          {/* Quick-capture bar when user highlights text inside the transcript */}
          {highlightedSelection && !quotedContext && (
            <div className="px-3 py-2 rounded-2xl bg-[#F5F2FF] dark:bg-indigo-950/60 border border-[#DDD0FF] dark:border-indigo-800/80 flex items-center justify-between gap-2 animate-in fade-in duration-150">
              <div className="min-w-0 text-left">
                <p className="text-[11px] font-semibold text-[#5B3CF5] dark:text-[#A5B4FC]">
                  Selected text
                </p>
                <p className="text-[12px] text-slate-700 dark:text-slate-200 truncate">
                  “{highlightedSelection}”
                </p>
              </div>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  handleSelectQuotedSection({
                    text: highlightedSelection,
                    label: deriveSectionLabel(highlightedSelection, 'Selected text'),
                  })
                }
                className="px-2.5 py-1.5 rounded-xl bg-[#5B3CF5] hover:bg-[#5233E6] text-white text-[11.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Quote className="w-3 h-3" />
                <span>Ask about this</span>
              </button>
            </div>
          )}

          {/* Active Retrieved Section Context Card */}
          {quotedContext && (
            <div className="px-3 py-2 rounded-2xl bg-[#F5F2FF] dark:bg-indigo-950/60 border border-[#DDD0FF] dark:border-indigo-800/80 flex items-start justify-between gap-2 animate-in fade-in duration-150">
              <div className="min-w-0 text-left space-y-0.5">
                <p className="text-[11px] font-semibold text-[#5B3CF5] dark:text-[#A5B4FC] flex items-center gap-1">
                  <Quote className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    Asking about: {quotedContext.label || 'Selected section'}
                  </span>
                </p>
                <p className="text-[12px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug">
                  {quotedContext.text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuotedContext(null)}
                className="w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-white/70 dark:hover:bg-slate-800/70 transition-colors cursor-pointer shrink-0"
                aria-label="Clear selected section"
                title="Remove section context"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Attachment size/count notice */}
          {attachmentNotice && (
            <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/80 text-[12px] font-medium text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2">
              <span className="truncate">{attachmentNotice}</span>
              <button
                type="button"
                onClick={() => setAttachmentNotice(null)}
                className="text-amber-600 dark:text-amber-300 hover:opacity-80 cursor-pointer shrink-0"
                aria-label="Dismiss notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Pending Attachments Preview Strip */}
          {pendingAttachments.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {pendingAttachments.map((att) => (
                <div
                  key={att.id}
                  className="relative flex items-center gap-2 rounded-2xl bg-[#F4F6FA] dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 p-1.5 pr-7 shrink-0 max-w-[200px]"
                >
                  {att.kind === 'image' && att.previewUrl ? (
                    <img
                      src={att.previewUrl}
                      alt={att.name}
                      className="w-10 h-10 rounded-xl object-cover shrink-0 bg-slate-200 dark:bg-slate-700"
                    />
                  ) : att.kind === 'video' ? (
                    <div className="w-10 h-10 rounded-xl bg-[#F5F2FF] dark:bg-indigo-950/70 text-[#633BF5] dark:text-[#818CF8] flex items-center justify-center shrink-0">
                      <VideoIcon className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-[#EFF3F8] dark:bg-slate-700 text-slate-600 dark:text-slate-200 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                  )}

                  <div className="min-w-0 text-left">
                    <p className="text-[12px] font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {att.name}
                    </p>
                    <p className="text-[10.5px] text-slate-500 dark:text-slate-400">
                      {formatFileSize(att.size)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removePendingAttachment(att.id)}
                    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/95 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white flex items-center justify-center cursor-pointer shadow-2xs"
                    aria-label={`Remove ${att.name}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-end gap-1.5 bg-[#F4F6FA] dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-800 rounded-[22px] pl-1.5 pr-1.5 py-1.5 focus-within:border-[#6366F1] focus-within:ring-3 focus-within:ring-[#6366F1]/15 transition-all"
          >
            {/* Left Add (+) Attachment Button + Popover Menu */}
            <div ref={attachMenuContainerRef} className="relative shrink-0">
              <button
                type="button"
                disabled={isSending}
                onClick={() => setIsAttachMenuOpen((prev) => !prev)}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50 ${
                  isAttachMenuOpen
                    ? 'bg-[#633BF5] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/80 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-700/80'
                }`}
                aria-label="Attach image, video, or file"
                title="Attach image, video, or file"
                aria-expanded={isAttachMenuOpen}
              >
                <Plus
                  className={`w-[19px] h-[19px] stroke-[2.2] transition-transform duration-150 ${
                    isAttachMenuOpen ? 'rotate-45' : ''
                  }`}
                />
              </button>

              {isAttachMenuOpen && (
                <div className="absolute bottom-12 left-0 z-20 w-48 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.25)] p-1.5 space-y-0.5 animate-in fade-in slide-in-from-bottom-2 duration-150">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left flex items-center gap-2.5 text-[13px] font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#F5F2FF] dark:bg-indigo-950/70 text-[#633BF5] dark:text-[#818CF8] flex items-center justify-center shrink-0">
                      <ImageIcon className="w-4 h-4" />
                    </span>
                    <span>Attach Image</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => videoInputRef.current?.click()}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left flex items-center gap-2.5 text-[13px] font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#F5F2FF] dark:bg-indigo-950/70 text-[#633BF5] dark:text-[#818CF8] flex items-center justify-center shrink-0">
                      <VideoIcon className="w-4 h-4" />
                    </span>
                    <span>Attach Video</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-left flex items-center gap-2.5 text-[13px] font-medium text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#EFF3F8] dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </span>
                    <span>Attach File</span>
                  </button>
                </div>
              )}
            </div>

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
              placeholder={
                quotedContext
                  ? 'Ask a question about this section...'
                  : 'Ask about Cronium or anything else...'
              }
              rows={1}
              disabled={isSending}
              className="flex-1 bg-transparent resize-none py-1.5 px-1 text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none leading-relaxed max-h-[120px] disabled:opacity-60"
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
                disabled={!canSubmit}
                className="w-9 h-9 rounded-full bg-gradient-to-br from-[#633BF5] via-[#7C3AED] to-[#A855F7] text-white flex items-center justify-center shrink-0 shadow-xs transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                aria-label="Send message"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
