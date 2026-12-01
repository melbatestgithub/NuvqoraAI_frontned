import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUp,
  BookOpen,
  Bot,
  Check,
  FileText,
  Loader2,
  Plus,
  Paperclip,
  ShieldCheck,
  Sparkles,
  User,
  X,
  Zap,
  CircleHelp,
  Headphones,
  Building2,
  ChevronRight,
} from "lucide-react";

import {
  createGuestSession,
  streamGuestMessage,
  uploadGuestDocument,
  getGuestHistory,
  clearGuestSession,
  type GuestMessage,
  type GuestSource,
} from "../api/guest";

import SourceReferences from "../components/SourceReferences";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
  sources?: GuestSource[];
  rag_used?: boolean;
}

const MAX_FILE_SIZE = 15 * 1024 * 1024;

const WELCOME_MESSAGE: ChatMessage = {
  id: "welcome-message",
  role: "assistant",
  content:
    "Hello! I'm Nuvqora, developed by Melaku Zeleke. I'm here to help you with questions, explain information, and guide you through solutions. How can I help you today?",
};

const suggestedQuestions = [
  {
    icon: CircleHelp,
    title: "General questions",
    description: "Learn what Nuvqora can help you with",
    message: "What can you help me with?",
  },
  {
    icon: Building2,
    title: "Company information",
    description: "Explore business information",
    message: "Tell me about your company and its services.",
  },
  {
    icon: Headphones,
    title: "Customer support",
    description: "Get help with an issue",
    message: "How can I get customer support?",
  },
];

function formatTime(date?: string) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AssistantContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const elements: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();

    if (!line) {
      index++;
      continue;
    }

    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);

    if (headingMatch) {
      elements.push(
        <h3
          key={`heading-${index}`}
          className="mb-2 mt-5 text-base font-bold tracking-tight text-slate-900 first:mt-0"
        >
          {headingMatch[1]}
        </h3>
      );

      index++;
      continue;
    }

    const numberedPattern =
      /^(?:\d+[\.\)]|Step\s+\d+[:.]?)\s*(.+)$/i;

    const numberedMatch = line.match(numberedPattern);

    if (numberedMatch) {
      const steps: string[] = [];

      while (index < lines.length) {
        const current = lines[index].trim();
        const match = current.match(numberedPattern);

        if (match) {
          steps.push(match[1]);
          index++;
        } else if (!current && steps.length > 0) {
          const next = lines[index + 1]?.trim() || "";

          if (numberedPattern.test(next)) {
            index++;
            continue;
          }

          break;
        } else {
          break;
        }
      }

      elements.push(
        <div key={`steps-${index}`} className="my-4 space-y-3">
          {steps.map((step, stepIndex) => (
            <div key={stepIndex} className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700">
                {stepIndex + 1}
              </span>

              <p className="min-w-0 flex-1 pt-0.5 text-sm leading-7 text-slate-700">
                {step}
              </p>
            </div>
          ))}
        </div>
      );

      continue;
    }

    if (/^[-*•]\s+/.test(line)) {
      const bullets: string[] = [];

      while (
        index < lines.length &&
        /^[-*•]\s+/.test(lines[index].trim())
      ) {
        bullets.push(
          lines[index].trim().replace(/^[-*•]\s+/, "")
        );
        index++;
      }

      elements.push(
        <ul key={`bullets-${index}`} className="my-4 space-y-2.5">
          {bullets.map((bullet, bulletIndex) => (
            <li key={bulletIndex} className="flex items-start gap-3">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />

              <span className="text-sm leading-7 text-slate-700">
                {bullet}
              </span>
            </li>
          ))}
        </ul>
      );

      continue;
    }

    const paragraph: string[] = [];

    while (index < lines.length && lines[index].trim()) {
      const current = lines[index].trim();

      if (
        /^#{1,4}\s+/.test(current) ||
        numberedPattern.test(current) ||
        /^[-*•]\s+/.test(current)
      ) {
        break;
      }

      paragraph.push(current);
      index++;
    }

    if (paragraph.length === 0) {
      index++;
      continue;
    }

    elements.push(
      <p
        key={`paragraph-${index}`}
        className="mb-3 text-sm leading-7 text-slate-700 last:mb-0"
      >
        {paragraph.join(" ")}
      </p>
    );
  }

  return <div className="break-words">{elements}</div>;
}

function WelcomeContent() {
  return (
    <div className="space-y-3">
      <p className="text-sm leading-7 text-slate-700">
        Hello! I'm{" "}
        <span className="font-extrabold tracking-tight text-blue-700">
          Nuvqora
        </span>
        , developed by{" "}
        <span className="font-semibold text-slate-900">
          Melaku Zeleke
        </span>
        .
      </p>

      <p className="text-sm leading-7 text-slate-700">
        I'm here to help you with questions, explain information, and
        guide you through solutions.
      </p>

      <p className="text-sm font-medium leading-7 text-slate-800">
        How can I help you today?
      </p>
    </div>
  );
}

function BrandMark({ small = false }: { small?: boolean }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white ${
        small ? "h-9 w-9" : "h-11 w-11"
      }`}
    >
      <Bot size={small ? 20 : 24} />
    </div>
  );
}

export default function GuestChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    WELCOME_MESSAGE,
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [streamingMessageId, setStreamingMessageId] =
    useState<string | null>(null);
  const [initializing, setInitializing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [error, setError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Prevent multiple session/history initialization requests.
  const initializationPromiseRef =
    useRef<Promise<boolean> | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, sending, streaming, scrollToBottom]);

  /**
   * Initializes the guest session in the background.
   *
   * This function does NOT block the chat interface from rendering.
   * It only runs when a session is required.
   */
  const initializeChat = useCallback((): Promise<boolean> => {
    // Reuse an initialization request already in progress.
    if (initializationPromiseRef.current) {
      return initializationPromiseRef.current;
    }

    const initialization = (async (): Promise<boolean> => {
      try {
        setLoading(true);
        setError("");

        const existingToken = sessionStorage.getItem(
          "Nuvqora_guest_token"
        );

        // First-time visitor: create guest session.
        if (!existingToken) {
          await createGuestSession();

          setMessages([WELCOME_MESSAGE]);

          return true;
        }

        // Existing visitor: restore conversation history.
        try {
          const history = await getGuestHistory();

          const restoredMessages: ChatMessage[] =
            history.messages.map((message: GuestMessage) => ({
              id: message.id,
              role: message.role,
              content: message.content,
              created_at: message.created_at,
              sources:
                message.metadata?.sources ??
                message.sources ??
                [],
              rag_used:
                message.metadata?.rag_used ??
                message.rag_used ??
                false,
            }));

          setMessages(
            restoredMessages.length > 0
              ? restoredMessages
              : [WELCOME_MESSAGE]
          );

          return true;
        } catch (historyError) {
          console.error(
            "Guest history restoration failed:",
            historyError
          );

          const status = (
            historyError as {
              response?: {
                status?: number;
              };
            }
          ).response?.status;

          // Invalid or expired guest session.
          if (status === 401) {
            clearGuestSession();

            await createGuestSession();

            setMessages([WELCOME_MESSAGE]);

            return true;
          }

          // History is optional.
          // Do not make the chat unavailable because history failed.
          setMessages([WELCOME_MESSAGE]);

          return true;
        }
      } catch (err) {
        console.error("Guest initialization failed:", err);

        setError(
          "Connection is taking longer than expected. You can still write your message."
        );

        return false;
      } finally {
        setLoading(false);

        // Allow retry if initialization failed.
        initializationPromiseRef.current = null;
      }
    })();

    initializationPromiseRef.current = initialization;

    return initialization;
  }, []);

  // Initialize session in the background.
  // The chat interface is already visible.
  useEffect(() => {
    void initializeChat();
  }, [initializeChat]);

  const handleSend = async (customMessage?: string) => {
    const message = (customMessage ?? input).trim();

    if (
      !message ||
      sending ||
      uploading ||
      initializing
    ) {
      return;
    }

    setError("");
    setSending(true);
    setStreaming(false);
    setInput("");

    const userMessageId = crypto.randomUUID();
    const assistantMessageId = crypto.randomUUID();

    let assistantMessageCreated = false;
    let completed = false;

    try {
      // Wait for session initialization only when sending.
      // The user can already see and use the interface.
      const sessionReady = await initializeChat();

      if (!sessionReady) {
        throw new Error(
          "Unable to connect to Nuvqora. Please try sending your message again."
        );
      }

      // Display the user message once the session is ready.
      setMessages((previous) => [
        ...previous,
        {
          id: userMessageId,
          role: "user",
          content: message,
        },
      ]);

      await streamGuestMessage(message, (event) => {
        switch (event.type) {
          case "start": {
            assistantMessageCreated = true;

            setMessages((previous) => [
              ...previous,
              {
                id: assistantMessageId,
                role: "assistant",
                content: "",
                sources: [],
                rag_used: false,
              },
            ]);

            setStreamingMessageId(assistantMessageId);

            break;
          }

          case "sources": {
            setMessages((previous) =>
              previous.map((item) =>
                item.id === assistantMessageId
                  ? {
                      ...item,
                      sources: event.sources ?? [],
                      rag_used: event.rag_used,
                    }
                  : item
              )
            );

            break;
          }

          case "token": {
            setStreaming(true);

            setMessages((previous) =>
              previous.map((item) =>
                item.id === assistantMessageId
                  ? {
                      ...item,
                      content: item.content + event.content,
                    }
                  : item
              )
            );

            break;
          }

          case "complete": {
            completed = true;

            setMessages((previous) =>
              previous.map((item) =>
                item.id === assistantMessageId
                  ? {
                      ...item,
                      content: event.assistant_message,
                      sources: event.sources ?? [],
                      rag_used: event.rag_used,
                    }
                  : item
              )
            );

            setStreaming(false);
            setStreamingMessageId(null);

            break;
          }

          case "error": {
            throw new Error(event.message);
          }
        }
      });

      if (!completed) {
        throw new Error(
          "The response ended before Nuvqora finished answering. Please try again."
        );
      }
    } catch (err) {
      console.error("Guest streaming message failed:", err);

      if (assistantMessageCreated) {
        setMessages((previous) =>
          previous.filter(
            (item) => item.id !== assistantMessageId
          )
        );
      }

      setInput(message);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to send your message. Please try again."
      );
    } finally {
      setSending(false);
      setStreaming(false);
      setStreamingMessageId(null);

      textareaRef.current?.focus();
    }
  };

  const handleUploadFiles = async (
    files: FileList | null
  ) => {
    if (
      !files ||
      files.length === 0 ||
      uploading ||
      sending ||
      initializing
    ) {
      return;
    }

    const selectedFiles = Array.from(files);

    setError("");
    setUploading(true);

    try {
      // Ensure a guest session exists before uploading.
      const sessionReady = await initializeChat();

      if (!sessionReady) {
        throw new Error(
          "Unable to connect to Nuvqora. Please try uploading again."
        );
      }

      for (const file of selectedFiles) {
        const extension = file.name.split(".").pop()?.toLowerCase();

        if (!extension || !["pdf", "txt"].includes(extension)) {
          throw new Error(
            `${file.name}: only PDF and TXT documents are supported.`
          );
        }

        if (file.size === 0) {
          throw new Error(`${file.name}: this document is empty.`);
        }

        if (file.size > MAX_FILE_SIZE) {
          throw new Error(
            `${file.name}: the maximum file size is 15 MB.`
          );
        }

        await uploadGuestDocument(file);

        setUploadedFiles((previous) =>
          previous.includes(file.name)
            ? previous
            : [...previous, file.name]
        );
      }

      setMessages((previous) => [
        ...previous,
        {
          id: `upload-${Date.now()}`,
          role: "assistant",
          content:
            selectedFiles.length === 1
              ? `Your document "${selectedFiles[0].name}" has been processed successfully. You can now ask me questions about it.`
              : `${selectedFiles.length} documents have been processed successfully. You can now ask me questions about them.`,
        },
      ]);
    } catch (err: any) {
      console.error("Guest document upload failed:", err);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Unable to upload your document. Please try again."
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleNewChat = async () => {
    if (sending || uploading || initializing) return;

    try {
      setInitializing(true);
      setError("");

      // Ensure session initialization isn't running concurrently.
      const sessionReady = await initializeChat();

      if (!sessionReady) {
        throw new Error(
          "Unable to connect. Please try again."
        );
      }

      await clearGuestSession();

      setMessages([WELCOME_MESSAGE]);
      setInput("");
      setUploadedFiles([]);

      await createGuestSession();
    } catch (err) {
      console.error("New guest chat failed:", err);

      setError(
        "Unable to create a new conversation. Please try again."
      );
    } finally {
      setInitializing(false);
    }
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSend();
    }
  };

  const isEmptyConversation =
    messages.length === 1 &&
    messages[0].id === "welcome-message";

  return (
    <div className="flex h-[100dvh] min-h-[560px] w-full flex-col overflow-hidden bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="relative z-20 flex h-[72px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7 lg:px-10">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Link
            to="/"
            aria-label="Back to home"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
          >
            <ArrowLeft size={19} />
          </Link>

          <BrandMark />

          <div className="min-w-0">
            <h1 className="text-base font-extrabold tracking-tight text-slate-900">
              Nuvqora{" "}
              <span className="font-medium text-blue-600">
                AI
              </span>
            </h1>

            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  loading
                    ? "animate-pulse bg-amber-400"
                    : "bg-emerald-500"
                }`}
              />

              <p className="truncate text-xs text-slate-500">
                {loading
                  ? "Connecting to assistant..."
                  : "Intelligent customer support"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => void handleNewChat()}
            disabled={sending || uploading || initializing}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
          >
            {initializing ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Plus size={17} />
            )}

            <span className="hidden sm:inline">
              New conversation
            </span>

            <span className="sm:hidden">New</span>
          </button>

          <Link
            to="/register"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:px-5"
          >
            <span className="hidden sm:inline">
              Create account
            </span>

            <span className="sm:hidden">Sign up</span>

            <ChevronRight size={15} />
          </Link>
        </div>
      </header>

      {/* Main workspace */}
      <main className="flex min-h-0 flex-1 flex-col">
        {/* Conversation */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto min-h-full w-full max-w-[1500px] px-4 py-7 sm:px-7 sm:py-9 lg:px-12 xl:px-16">
            {/* Welcome */}
            {isEmptyConversation && (
              <div className="flex min-h-[500px] flex-col items-center justify-center py-10 text-center">
                <div className="relative mb-7">
                  <div className="absolute -inset-8 rounded-full bg-blue-100/70 blur-3xl" />

                  <div className="relative flex h-20 w-20 items-center justify-center rounded-[24px] bg-blue-600 text-white shadow-xl shadow-blue-600/20 sm:h-24 sm:w-24">
                    <Bot size={43} strokeWidth={1.7} />
                  </div>

                  <div className="absolute -bottom-2 -right-3 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 bg-white text-blue-600 shadow-md">
                    <Sparkles size={19} />
                  </div>
                </div>

                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      loading
                        ? "animate-pulse bg-amber-400"
                        : "bg-emerald-500"
                    }`}
                  />

                  <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-blue-700">
                    {loading
                      ? "Connecting to Nuvqora"
                      : "Nuvqora AI Assistant"}
                  </span>
                </div>

                <h2 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-slate-950 sm:text-5xl">
                  How can we help you
                  <span className="block text-blue-600">
                    today?
                  </span>
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-7 text-slate-500 sm:text-base sm:leading-8">
                  Ask a question, explore business information, or
                  get guidance from Nuvqora. Start a conversation
                  and discover a smarter way to access customer
                  support.
                </p>

                <div className="mt-11 w-full max-w-4xl">
                  <div className="mb-4 flex items-center justify-center gap-2">
                    <Sparkles size={15} className="text-blue-600" />

                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Suggested questions
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
                    {suggestedQuestions.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.title}
                          type="button"
                          onClick={() => void handleSend(item.message)}
                          disabled={sending || uploading}
                          className="group rounded-xl border border-slate-200 bg-white p-5 text-left transition duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-900/5 disabled:cursor-not-allowed disabled:opacity-50 sm:p-6"
                        >
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                            <Icon size={21} />
                          </div>

                          <h3 className="mt-5 text-sm font-bold text-slate-900">
                            {item.title}
                          </h3>

                          <p className="mt-2 text-xs leading-6 text-slate-500">
                            {item.description}
                          </p>

                          <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-blue-600 opacity-0 transition group-hover:opacity-100">
                            Ask Nuvqora
                            <ChevronRight size={14} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs text-slate-400">
                  <span className="flex items-center gap-2">
                    <ShieldCheck size={15} className="text-emerald-600" />
                    Secure guest session
                  </span>

                  <span className="flex items-center gap-2">
                    <Zap size={15} className="text-blue-600" />
                    AI-powered assistance
                  </span>

                  <span className="flex items-center gap-2">
                    <BookOpen size={15} className="text-blue-600" />
                    Knowledge-based answers
                  </span>
                </div>
              </div>
            )}

            {/* Messages */}
            {!isEmptyConversation && (
              <div className="mx-auto w-full max-w-5xl space-y-8 pb-8">
                {messages.map((message) => {
                  const isUser = message.role === "user";

                  return (
                    <article
                      key={message.id}
                      className={`flex items-start gap-3 sm:gap-4 ${
                        isUser ? "flex-row-reverse" : ""
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isUser
                            ? "border border-slate-200 bg-white text-slate-600"
                            : "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                        }`}
                      >
                        {isUser ? (
                          <User size={19} />
                        ) : (
                          <Bot size={21} />
                        )}
                      </div>

                      <div
                        className={`flex min-w-0 max-w-[90%] flex-col sm:max-w-[82%] ${
                          isUser ? "items-end" : "items-start"
                        }`}
                      >
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-800">
                            {isUser ? "You" : "Nuvqora AI"}
                          </span>

                          {message.created_at && (
                            <span className="text-[10px] text-slate-400">
                              {formatTime(message.created_at)}
                            </span>
                          )}

                          {!isUser && message.rag_used && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-100 bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
                              <BookOpen size={11} />
                              Knowledge used
                            </span>
                          )}
                        </div>

                        <div
                          className={`w-full rounded-2xl px-4 py-4 sm:px-5 ${
                            isUser
                              ? "rounded-tr-sm bg-blue-600 text-white shadow-md shadow-blue-900/10"
                              : "rounded-tl-sm border border-slate-200 bg-white text-slate-700 shadow-sm"
                          }`}
                        >
                          {isUser ? (
                            <p className="whitespace-pre-wrap break-words text-sm leading-7 text-white">
                              {message.content}
                            </p>
                          ) : message.id === "welcome-message" ? (
                            <WelcomeContent />
                          ) : (
                            <AssistantContent content={message.content} />
                          )}
                        </div>

                        {!isUser && (
                          <>
                            <div className="mt-3 w-full">
                              <SourceReferences
                                sources={message.sources ?? []}
                              />
                            </div>

                            {sending &&
                              streamingMessageId === message.id &&
                              message.content && (
                                <span
                                  aria-label="Nuvqora is writing"
                                  className="mt-2 inline-block h-4 w-1 animate-pulse rounded-full bg-blue-500"
                                />
                              )}
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}

                {/* Thinking indicator */}
                {sending && !streaming && (
                  <div className="flex items-start gap-3 sm:gap-4">
                    <BrandMark small />

                    <div>
                      <p className="mb-2 text-xs font-bold text-slate-800">
                        Nuvqora AI
                      </p>

                      <div className="flex items-center gap-3 rounded-xl rounded-tl-sm border border-slate-200 bg-white px-5 py-4 shadow-sm">
                        <div className="flex items-center gap-1.5">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.3s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.15s]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-blue-600" />
                        </div>

                        <span className="text-xs text-slate-500">
                          Nuvqora is reviewing your question...
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-auto mb-3 flex w-[calc(100%-2rem)] max-w-5xl items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="shrink-0 rounded-md p-1 transition hover:bg-red-100"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Composer area */}
        <section className="shrink-0 border-t border-slate-200 bg-white px-4 pb-4 pt-4 sm:px-7 sm:pb-5">
          <div className="mx-auto w-full max-w-5xl">
            {/* Uploaded documents */}
            {uploadedFiles.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {uploadedFiles.map((filename) => (
                  <div
                    key={filename}
                    title={filename}
                    className="inline-flex max-w-full items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700"
                  >
                    <FileText size={14} className="shrink-0" />

                    <span className="max-w-[220px] truncate">
                      {filename}
                    </span>

                    <Check size={13} className="shrink-0" />
                  </div>
                ))}
              </div>
            )}

            {/* Upload status */}
            {uploading && (
              <div className="mb-3 flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
                <Loader2
                  size={17}
                  className="animate-spin text-blue-600"
                />

                <div>
                  <p className="text-xs font-semibold text-blue-800">
                    Processing your documents
                  </p>

                  <p className="mt-0.5 text-[11px] text-blue-600">
                    Please wait while Nuvqora prepares your knowledge.
                  </p>
                </div>
              </div>
            )}

            {/* Message composer */}
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void handleSend();
              }}
              className="rounded-2xl border border-slate-200 bg-white shadow-sm transition focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-50"
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                disabled={sending || uploading || initializing}
                placeholder="Write your message to Nuvqora..."
                rows={2}
                maxLength={10000}
                className="max-h-36 min-h-[66px] w-full resize-none rounded-t-2xl bg-transparent px-5 py-4 text-sm leading-6 text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-50"
              />

              <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-3 py-2.5 sm:px-4">
                <div className="flex min-w-0 items-center gap-2 text-xs text-slate-400">
                  <ShieldCheck
                    size={15}
                    className="shrink-0 text-emerald-600"
                  />

                  <span className="hidden sm:inline">
                    Your guest conversation is private
                  </span>

                  <span className="sm:hidden">
                    Private session
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden text-[10px] text-slate-400 sm:inline">
                    {input.length}/10000
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    multiple
                    className="hidden"
                    disabled={sending || uploading || initializing}
                    onChange={(event) =>
                      void handleUploadFiles(event.target.files)
                    }
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={sending || uploading || initializing}
                    title="Attach PDF or TXT documents (maximum 15 MB each)"
                    aria-label="Attach documents"
                    className="flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-500 transition hover:bg-blue-50 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Paperclip size={18} />

                    <span className="hidden sm:inline">
                      Attach
                    </span>
                  </button>

                  <button
                    type="submit"
                    disabled={
                      !input.trim() ||
                      sending ||
                      uploading ||
                      initializing
                    }
                    aria-label="Send message"
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
                  >
                    {sending ? (
                      <Loader2
                        size={19}
                        className="animate-spin"
                      />
                    ) : (
                      <ArrowUp size={20} />
                    )}
                  </button>
                </div>
              </div>
            </form>

            {/* Composer footer */}
            <div className="mt-3 flex flex-col items-center justify-between gap-1.5 text-center sm:flex-row">
              <p className="text-[10px] text-slate-400">
                PDF and TXT supported · Maximum 15 MB per document ·
                Enter to send
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="hidden h-8 shrink-0 items-center justify-center border-t border-slate-100 bg-white sm:flex">
        <p className="text-[10px] font-semibold tracking-[0.12em] text-slate-400">
          Nuvqora AI · INTELLIGENT CUSTOMER SUPPORT
        </p>
      </footer>
    </div>
  );
}