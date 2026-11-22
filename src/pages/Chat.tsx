
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  Bot,
  Plus,
  Send,
  MessageSquare,
  Trash2,
  Pencil,
  BookOpen,
  User as UserIcon,
  LoaderCircle,
  Sparkles,
  ArrowUpRight,
  PanelTop,
  ShieldCheck,
  FileText,
} from "lucide-react";
import { conversationApi } from "../api/conversations";
import type { Conversation, ChatMessage } from "../types";
import MessageContent from "../components/MessageContent";

const suggestions = [
  {
    icon: BookOpen,
    title: "Explore my knowledge base",
    description: "Find and explain information from my documents.",
    prompt: "Explain the information available in my knowledge base.",
  },
  {
    icon: MessageSquare,
    title: "Customer support",
    description: "Help me respond to customer questions.",
    prompt: "Help me answer a customer question professionally.",
  },
  {
    icon: Sparkles,
    title: "Explore Nuvqora's capabilities",
    description: "Discover what your AI assistant can do.",
    prompt: "What can you help me with?",
  },
  {
    icon: FileText,
    title: "Improve my workflow",
    description: "Get ideas to improve customer support.",
    prompt: "How can I improve my customer support workflow?",
  },
];

export default function Chat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
const [loading, setLoading] = useState(false);
const [streaming, setStreaming] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState("");
  
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function loadConversations() {
    try {
      const data = await conversationApi.list();
      setConversations(data);
    } catch {
      setError("Unable to load your conversations.");
    } finally {
      setPageLoading(false);
    }
  }

  useEffect(() => {
    void loadConversations();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  async function selectConversation(id: string) {
    if (loading) return;

    setActiveId(id);
    setMessages([]);
    setError("");
    setPageLoading(true);

    try {
      const history = await conversationApi.history(id);
      setMessages(history.messages);
    } catch {
      setError("Unable to load conversation history.");
    } finally {
      setPageLoading(false);
    }
  }

  function newConversation() {
    if (loading) return;

    setActiveId(null);
    setMessages([]);
    setInput("");
    setError("");
    inputRef.current?.focus();
  }

async function sendMessage(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();

  const content = input.trim();

  if (!content || loading) return;

  setInput("");
  setError("");
  setLoading(true);
  setStreaming(false);

  const userMessageId = crypto.randomUUID();
  const assistantMessageId = crypto.randomUUID();

  let assistantMessageCreated = false;
  let completed = false;

  setMessages((previous) => [
    ...previous,
    {
      id: userMessageId,
      role: "user",
      content,
    },
  ]);

  try {
    await conversationApi.streamMessage(
      content,
      activeId || undefined,
      (event) => {
        switch (event.type) {
          case "start": {
            setActiveId(event.conversation_id);

            // Add an empty assistant message immediately.
            setMessages((previous) => [
              ...previous,
              {
                id: assistantMessageId,
                role: "assistant",
                content: "",
              },
            ]);

            assistantMessageCreated = true;
            break;
          }

          case "sources": {
            setMessages((previous) =>
              previous.map((message) =>
                message.id === assistantMessageId
                  ? {
                      ...message,
                      sources: event.sources,
                    }
                  : message
              )
            );
            break;
          }

          case "token": {
            setStreaming(true);

            // Append each incoming Gemini token to the same message.
            setMessages((previous) =>
              previous.map((message) =>
                message.id === assistantMessageId
                  ? {
                      ...message,
                      content: message.content + event.content,
                    }
                  : message
              )
            );

            break;
          }

          case "complete": {
            completed = true;

            setActiveId(event.conversation_id);

            // Use the final backend response as the authoritative content.
            setMessages((previous) =>
              previous.map((message) =>
                message.id === assistantMessageId
                  ? {
                      ...message,
                      content: event.assistant_message,
                      sources: event.sources,
                    }
                  : message
              )
            );

            // Stop the typing indicator as soon as generation is complete.
            setLoading(false);
            setStreaming(false);

            break;
          }

          case "error": {
            throw new Error(event.message);
          }
        }
      }
    );

    if (!completed) {
      throw new Error("The response ended before Nuvqora finished answering.");
    }

    await loadConversations();
  } catch (error) {
    // Remove the incomplete assistant response, but preserve the user's message.
    if (assistantMessageCreated) {
      setMessages((previous) =>
        previous.filter(
          (message) => message.id !== assistantMessageId
        )
      );
    }

    setInput(content);

    setError(
      error instanceof Error
        ? error.message
        : "Nuvqora couldn't process your message. Please try again."
    );
  } finally {
    setLoading(false);
    setStreaming(false);
    inputRef.current?.focus();
  }
}

  async function renameConversation(conversation: Conversation) {
    const title = window.prompt(
      "Enter a new conversation title:",
      conversation.title || "",
    );

    if (!title?.trim()) return;

    try {
      await conversationApi.rename(conversation.id, title.trim());
      await loadConversations();
    } catch {
      setError("Unable to rename conversation.");
    }
  }

  async function deleteConversation(id: string) {
    if (!window.confirm("Delete this conversation permanently?")) return;

    try {
      await conversationApi.delete(id);

      if (activeId === id) {
        newConversation();
      }

      await loadConversations();
    } catch {
      setError("Unable to delete conversation.");
    }
  }

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeId,
  );

  return (
    <div className="flex h-dvh min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[#f8fafc] text-slate-800">
      {/* Top bar */}
      <header className="z-10 flex h-[72px] shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-100">
            <Bot size={21} />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-[15px] font-bold tracking-tight text-slate-900">
                Nuvqora AI
              </h1>
              <span className="hidden rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-600 sm:inline-flex">
                Assistant
              </span>
            </div>

            <p className="mt-0.5 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Your intelligent support workspace
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <div className="mr-2 hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-medium text-slate-500 sm:flex">
            <ShieldCheck size={13} className="text-emerald-600" />
            Private workspace
          </div>

          <button
            type="button"
            onClick={newConversation}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New conversation</span>
            <span className="sm:hidden">New chat</span>
          </button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Conversation history */}
        <aside className="hidden w-[260px] shrink-0 flex-col border-r border-slate-200/80 bg-white lg:flex xl:w-[285px]">
          <div className="border-b border-slate-100 p-4">
            <button
              type="button"
              onClick={newConversation}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-[13px] font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 disabled:opacity-50"
            >
              <Plus size={17} />
              Start a new conversation
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-5">
            <div className="mb-3 flex items-center justify-between px-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                Recent conversations
              </p>

              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                {conversations.length}
              </span>
            </div>

            {pageLoading && conversations.length === 0 ? (
              <div className="flex justify-center py-8">
                <LoaderCircle
                  size={19}
                  className="animate-spin text-blue-500"
                />
              </div>
            ) : conversations.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 px-3 py-6 text-center">
                <MessageSquare
                  size={20}
                  className="mx-auto mb-2 text-slate-300"
                />
                <p className="text-xs font-medium text-slate-500">
                  No conversations yet
                </p>
                <p className="mt-1 text-[10px] leading-5 text-slate-400">
                  Your conversations will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {conversations.map((conversation) => {
                  const isActive = activeId === conversation.id;

                  return (
                    <div
                      key={conversation.id}
                      className={`group flex items-center rounded-xl border transition ${
                        isActive
                          ? "border-blue-100 bg-blue-50/80"
                          : "border-transparent hover:border-slate-100 hover:bg-slate-50"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          void selectConversation(conversation.id)
                        }
                        disabled={loading}
                        className="flex min-w-0 flex-1 items-center gap-2.5 px-3 py-3 text-left disabled:cursor-not-allowed"
                      >
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            isActive
                              ? "bg-white text-blue-600 shadow-sm"
                              : "bg-slate-100 text-slate-400"
                          }`}
                        >
                          <MessageSquare size={15} />
                        </div>

                        <span
                          className={`min-w-0 flex-1 truncate text-[12px] font-medium ${
                            isActive ? "text-blue-800" : "text-slate-600"
                          }`}
                        >
                          {conversation.title || "New conversation"}
                        </span>
                      </button>

                      <div className="mr-1 flex shrink-0 items-center opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                        <button
                          type="button"
                          title="Rename conversation"
                          aria-label="Rename conversation"
                          onClick={() =>
                            void renameConversation(conversation)
                          }
                          className="rounded-md p-1.5 text-slate-400 transition hover:bg-white hover:text-blue-600"
                        >
                          <Pencil size={13} />
                        </button>

                        <button
                          type="button"
                          title="Delete conversation"
                          aria-label="Delete conversation"
                          onClick={() =>
                            void deleteConversation(conversation.id)
                          }
                          className="rounded-md p-1.5 text-slate-400 transition hover:bg-white hover:text-red-500"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 px-4 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <ShieldCheck size={15} />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-slate-600">
                  Conversation history
                </p>
                <p className="mt-0.5 text-[9px] text-slate-400">
                  Saved securely to your account
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main chat area */}
        <section className="flex min-w-0 flex-1 flex-col bg-[#f8fafc]">
          {/* Current conversation heading */}
          <div className="flex h-[54px] shrink-0 items-center justify-between border-b border-slate-200/70 bg-white/70 px-4 sm:px-7 lg:px-9">
            <div className="flex min-w-0 items-center gap-2">
              <PanelTop size={15} className="shrink-0 text-slate-400" />
              <span className="truncate text-[11px] font-semibold text-slate-600">
                {activeConversation?.title || "New conversation"}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Ready
            </div>
          </div>

          {/* Messages */}
          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-7 sm:px-6 sm:py-9 lg:px-10">
            <div className="mx-auto max-w-[820px]">
              {/* Welcome state */}
              {messages.length === 0 && !pageLoading && (
                <div className="flex min-h-[55vh] flex-col justify-center py-8">
                  <div className="mb-7 flex items-center gap-3">
                    <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-200/70">
                      <Sparkles size={25} />
                      <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#f8fafc] bg-emerald-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600">
                        Your AI assistant
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Knowledge-powered assistance
                      </p>
                    </div>
                  </div>

                  <h2 className="max-w-2xl text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-[38px]">
                    How can I help you
                    <span className="block bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                      today?
                    </span>
                  </h2>

                  <p className="mt-4 max-w-lg text-sm leading-7 text-slate-500">
                    Ask a question, explore your knowledge base, or get help
                    with customer support. Nuvqora is ready to assist you.
                  </p>

                  <div className="mt-9">
                    <div className="mb-3 flex items-center gap-2">
                      <Sparkles size={14} className="text-blue-500" />
                      <p className="text-[11px] font-bold uppercase tracking-[0.13em] text-slate-500">
                        Suggested starting points
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {suggestions.map(
                        ({ icon: Icon, title, description, prompt }) => (
                          <button
                            key={title}
                            type="button"
                            onClick={() => {
                              setInput(prompt);
                              inputRef.current?.focus();
                            }}
                            className="group rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md hover:shadow-blue-100/50"
                          >
                            <div className="mb-3 flex items-center justify-between">
                              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                                <Icon size={17} />
                              </div>
                              <ArrowUpRight
                                size={15}
                                className="text-slate-300 transition group-hover:text-blue-500"
                              />
                            </div>

                            <p className="text-[13px] font-bold text-slate-800">
                              {title}
                            </p>
                            <p className="mt-1.5 text-[11px] leading-5 text-slate-500">
                              {description}
                            </p>
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Loading history */}
              {pageLoading && (
                <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <LoaderCircle size={21} className="animate-spin" />
                  </div>
                  <p className="text-xs font-medium text-slate-500">
                    Loading your conversation...
                  </p>
                </div>
              )}

              {/* Message list */}
              {!pageLoading && (
                <div className="space-y-8">
                  {messages.map((message) => {
                    const isAssistant = message.role === "assistant";

                    return (
                      <div
                        key={message.id}
                        className={`flex items-start gap-3 sm:gap-4 ${
                          isAssistant ? "justify-start" : "justify-end"
                        }`}
                      >
                        {isAssistant && (
                          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-100">
                            <Bot size={18} />
                          </div>
                        )}

                        <div
                          className={`min-w-0 max-w-[88%] sm:max-w-[82%] ${
                            isAssistant
                              ? "rounded-2xl rounded-tl-md border border-slate-200/80 bg-white px-4 py-4 shadow-sm sm:px-5"
                              : "rounded-2xl rounded-tr-md bg-gradient-to-br from-blue-600 to-indigo-600 px-4 py-3.5 text-white shadow-md shadow-blue-100 sm:px-5"
                          }`}
                        >
                          <div
                            className={`mb-2 flex items-center gap-2 ${
                              isAssistant
                                ? "text-slate-400"
                                : "text-blue-100"
                            }`}
                          >
                            <span className="text-[10px] font-bold uppercase tracking-[0.12em]">
                              {isAssistant ? "Nuvqora AI" : "You"}
                            </span>
                          </div>

                          <MessageContent
                            content={message.content}
                            isUser={!isAssistant}
                          />

                          {isAssistant &&
                            message.sources &&
                            message.sources.length > 0 && (
                              <div className="mt-5 border-t border-slate-100 pt-4">
                                <div className="mb-3 flex items-center gap-2">
                                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                    <BookOpen size={14} />
                                  </div>
                                  <div>
                                    <p className="text-[11px] font-bold text-slate-700">
                                      Knowledge sources
                                    </p>
                                    <p className="text-[9px] text-slate-400">
                                      Documents used to support this response
                                    </p>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  {message.sources.map((source) => (
                                    <div
                                      key={source.chunk_id}
                                      className="flex min-w-0 items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2"
                                    >
                                      <div className="flex min-w-0 items-center gap-2">
                                        <FileText
                                          size={13}
                                          className="shrink-0 text-slate-400"
                                        />
                                        <span className="truncate text-[10px] font-medium text-slate-600">
                                          {source.document_title}
                                        </span>
                                      </div>

                                      <span className="shrink-0 rounded-md bg-blue-50 px-2 py-1 text-[9px] font-bold text-blue-700">
                                        {Math.round(source.similarity * 100)}%
                                        match
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                        </div>

                        {!isAssistant && (
                          <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm">
                            <UserIcon size={17} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Assistant thinking indicator */}
              {loading && (
                <div className="mt-8 flex items-start gap-3 sm:gap-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
                    <Bot size={18} />
                  </div>

                  <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1">
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.3s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500 [animation-delay:-0.15s]" />
                        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-500" />
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">
                       {streaming
  ? "Nuvqora is writing..."
  : "Nuvqora is preparing a response..."}    
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={bottomRef} />
            </div>
          </div>

          {/* Composer */}
          <div className="shrink-0 border-t border-slate-200/80 bg-white px-3 pb-4 pt-4 sm:px-6 sm:pb-5 lg:px-10">
            <div className="mx-auto max-w-[820px]">
              {error && (
                <div
                  role="alert"
                  className="mb-3 rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-600"
                >
                  {error}
                </div>
              )}

              <form
                onSubmit={sendMessage}
                className="group flex items-end gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm transition duration-200 focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-50"
              >
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey &&
                      !event.nativeEvent.isComposing
                    ) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                  placeholder="Ask Nuvqora anything..."
                  rows={1}
                  disabled={loading}
                  aria-label="Message Nuvqora"
                  className="max-h-36 min-h-12 flex-1 resize-none bg-transparent px-3 py-3.5 text-[13px] leading-6 text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-50"
                />

                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {loading ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <Send size={17} />
                  )}
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[10px] text-slate-400">
                <span>Enter to send</span>
                <span className="text-slate-300">·</span>
                <span>Shift + Enter for a new line</span>
                <span className="text-slate-300">·</span>
                <span>AI responses may contain mistakes. Verify important information.</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
