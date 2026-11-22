
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";

import {
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  Lock,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
  AlertCircle,
  Sparkles,
  Database,
  FileSearch,
  Check,
  CloudUpload,
} from "lucide-react";

import { knowledgeApi } from "../api/knowledge";
import { useAuth } from "../contexts/AuthContext";

import type {
  KnowledgeDocument,
  KnowledgeSearchResponse,
} from "../types";

const MAX_UPLOAD_SIZE = 10 * 1024 * 1024;

/* ---------------------------------------------
   API ERROR HANDLING
---------------------------------------------- */

function getApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const apiError = error as {
    response?: {
      status?: number;
      data?: {
        detail?: unknown;
        message?: unknown;
      };
    };
    message?: string;
  };

  const detail = apiError?.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    const messages = detail.map((item: unknown) => {
      if (typeof item === "string") {
        return item;
      }

      if (item && typeof item === "object") {
        const issue = item as {
          loc?: unknown;
          msg?: unknown;
        };

        const location = Array.isArray(issue.loc)
          ? issue.loc
              .map((part) => String(part))
              .join(" → ")
          : "";

        const message =
          typeof issue.msg === "string"
            ? issue.msg
            : "Invalid request value";

        return location
          ? `${location}: ${message}`
          : message;
      }

      return String(item);
    });

    return messages.join("; ");
  }

  if (typeof apiError?.response?.data?.message === "string") {
    return apiError.response.data.message;
  }

  if (apiError?.response?.status === 413) {
    return "The uploaded document is too large.";
  }

  if (apiError?.response?.status === 422) {
    return "The uploaded document request contains invalid data. Please check the file and try again.";
  }

  if (apiError?.response?.status === 401) {
    return "Your session has expired. Please sign in again.";
  }

  if (apiError?.response?.status === 403) {
    return "You do not have permission to perform this action.";
  }

  if (
    typeof apiError?.message === "string" &&
    apiError.message.trim()
  ) {
    return apiError.message;
  }

  return fallback;
}

/* ---------------------------------------------
   MAIN KNOWLEDGE PAGE
---------------------------------------------- */

export default function Knowledge() {
  const { user } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] =
    useState<KnowledgeSearchResponse | null>(null);
  const [searching, setSearching] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isAdmin = user?.is_admin === true;

  /* ---------------------------------------------
     LOAD DOCUMENTS
  ---------------------------------------------- */

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await knowledgeApi.list();

      setDocuments(response.documents ?? []);
    } catch (err: unknown) {
      console.error("Failed to load knowledge documents:", err);

      setError(
        getApiErrorMessage(
          err,
          "Unable to load your knowledge documents.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDocuments();
  }, []);

  /* ---------------------------------------------
     DOCUMENT UPLOAD
  ---------------------------------------------- */

  const handleFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!["pdf", "txt"].includes(extension ?? "")) {
      setError("Only PDF and TXT files are supported.");
      setSuccess("");
      event.target.value = "";
      return;
    }

    if (file.size === 0) {
      setError("The selected document is empty.");
      setSuccess("");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE) {
      setError("File size cannot exceed 10 MB.");
      setSuccess("");
      event.target.value = "";
      return;
    }

    try {
      setUploading(true);
      setError("");
      setSuccess("");

      const response = await knowledgeApi.upload(file);

      setSuccess(
        `${response.title} uploaded successfully. ${response.total_chunks} chunks created.`,
      );

      await loadDocuments();
    } catch (err: unknown) {
      console.error("Knowledge upload failed:", err);

      setError(
        getApiErrorMessage(
          err,
          "Failed to upload the document. Please try again.",
        ),
      );
    } finally {
      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  /* ---------------------------------------------
     DOCUMENT VISIBILITY
  ---------------------------------------------- */

  const handleVisibility = async (
    document: KnowledgeDocument,
  ) => {
    if (!isAdmin) return;

    try {
      setProcessingId(document.id);
      setError("");
      setSuccess("");

      if (document.is_public) {
        await knowledgeApi.unpublish(document.id);

        setSuccess(`"${document.title}" is now private.`);
      } else {
        if (document.status !== "completed") {
          setError("Only completed documents can be published.");
          return;
        }

        await knowledgeApi.publish(document.id);

        setSuccess(`"${document.title}" is now public.`);
      }

      await loadDocuments();
    } catch (err: unknown) {
      console.error("Visibility update failed:", err);

      setError(
        getApiErrorMessage(
          err,
          "Unable to update document visibility.",
        ),
      );
    } finally {
      setProcessingId(null);
    }
  };

  /* ---------------------------------------------
     DELETE DOCUMENT
  ---------------------------------------------- */

  const handleDelete = async (
    document: KnowledgeDocument,
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${document.title}"? This will also delete its knowledge chunks.`,
    );

    if (!confirmed) return;

    try {
      setProcessingId(document.id);
      setError("");
      setSuccess("");

      await knowledgeApi.delete(document.id);

      setDocuments((previous) =>
        previous.filter((item) => item.id !== document.id),
      );

      setSuccess("Document deleted successfully.");
    } catch (err: unknown) {
      console.error("Document deletion failed:", err);

      setError(
        getApiErrorMessage(
          err,
          "Unable to delete this document.",
        ),
      );
    } finally {
      setProcessingId(null);
    }
  };

  /* ---------------------------------------------
     KNOWLEDGE SEARCH
  ---------------------------------------------- */

  const handleSearch = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!searchQuery.trim()) return;

    try {
      setSearching(true);
      setError("");
      setSearchResults(null);

      const response = await knowledgeApi.search(
        searchQuery.trim(),
        5,
      );

      setSearchResults(response);
    } catch (err: unknown) {
      console.error("Knowledge search failed:", err);

      setError(
        getApiErrorMessage(
          err,
          "Knowledge search failed. Please try again.",
        ),
      );
    } finally {
      setSearching(false);
    }
  };

  /* ---------------------------------------------
     STATISTICS
  ---------------------------------------------- */

  const completedCount = documents.filter(
    (document) => document.status === "completed",
  ).length;

  const publicCount = documents.filter(
    (document) => document.is_public,
  ).length;

  const pendingCount = documents.filter(
    (document) =>
      document.status !== "completed" &&
      document.status !== "failed",
  ).length;

  /* ---------------------------------------------
     UTILITIES
  ---------------------------------------------- */

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  /* ---------------------------------------------
     RENDER
  ---------------------------------------------- */

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-[#f8fafc]">
      <div className="mx-auto w-full max-w-[1500px] space-y-7 px-4 py-6 sm:px-6 sm:py-8 xl:px-9">

        {/* Page heading */}
        <section className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Database size={16} />
              </div>

              <span className="text-[10px] font-bold uppercase tracking-[0.17em] text-blue-600">
                Nuvqora AI Workspace
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Knowledge Base
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Manage the information that powers Nuvqora's intelligence.
              Upload company documents, organize your knowledge, and
              test how accurately Nuvqora retrieves information.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => void loadDocuments()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={openFilePicker}
              disabled={uploading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:px-5 sm:text-sm"
            >
              {uploading ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Plus size={18} />
              )}

              {uploading ? "Uploading..." : "Upload document"}
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,application/pdf,text/plain"
            className="hidden"
            onChange={handleFileChange}
          />
        </section>

        {/* Notifications */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0"
            />

            <p className="flex-1 leading-5">{error}</p>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="rounded-md p-1 text-red-400 transition hover:bg-red-100 hover:text-red-700"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm text-emerald-700"
          >
            <CheckCircle2
              size={18}
              className="mt-0.5 shrink-0"
            />

            <p className="flex-1 leading-5">{success}</p>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success"
              className="rounded-md p-1 text-emerald-500 transition hover:bg-emerald-100 hover:text-emerald-700"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
          <StatCard
            icon={<FileText size={19} />}
            label="Total documents"
            value={documents.length}
            description="Documents in your library"
            color="blue"
          />

          <StatCard
            icon={<CheckCircle2 size={19} />}
            label="Processed"
            value={completedCount}
            description="Ready for AI retrieval"
            color="emerald"
          />

          <StatCard
            icon={<Globe size={19} />}
            label="Public documents"
            value={publicCount}
            description="Available to guest users"
            color="indigo"
          />

          <StatCard
            icon={<Clock size={19} />}
            label="Processing"
            value={pendingCount}
            description="Awaiting completion"
            color="amber"
          />
        </section>

        {/* Upload workspace */}
        <section className="relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-white to-blue-50/80 shadow-sm">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-blue-100/50 blur-3xl" />

          <div className="pointer-events-none absolute -bottom-24 right-1/3 h-48 w-48 rounded-full bg-indigo-100/40 blur-3xl" />

          <div className="relative grid items-center gap-7 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:px-9 lg:py-8">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-blue-600">
                <Sparkles size={13} />
                Build your AI knowledge
              </div>

              <h2 className="max-w-xl text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Give Nuvqora the knowledge to deliver better answers.
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
                Upload your company policies, product documentation,
                service information, and frequently asked questions.
                Nuvqora processes these files into searchable knowledge
                chunks to support more relevant responses.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                <FeatureNote label="PDF and TXT supported" />
                <FeatureNote label="Up to 10 MB per file" />
                <FeatureNote label="AI-powered retrieval" />
              </div>
            </div>

            <button
              type="button"
              onClick={openFilePicker}
              disabled={uploading}
              className="group flex min-w-[220px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-white/80 px-7 py-7 text-center transition hover:border-blue-400 hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                {uploading ? (
                  <Loader2 size={23} className="animate-spin" />
                ) : (
                  <CloudUpload size={24} />
                )}
              </div>

              <p className="mt-3 text-sm font-bold text-slate-800">
                {uploading
                  ? "Uploading document..."
                  : "Upload a document"}
              </p>

              <p className="mt-1 text-[10px] text-slate-400">
                Select a PDF or TXT file
              </p>
            </button>
          </div>
        </section>

        {/* Administrator information */}
        {isAdmin && (
          <section className="flex items-start gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 sm:p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
              <ShieldCheck size={19} />
            </div>

            <div>
              <p className="text-sm font-bold text-indigo-950">
                Administrator controls enabled
              </p>

              <p className="mt-1 max-w-3xl text-xs leading-5 text-indigo-800/80">
                You can publish completed documents to make them
                available to guest users and authenticated users.
                Private documents remain restricted according to
                your existing retrieval permissions.
              </p>
            </div>
          </section>
        )}

        {/* Retrieval testing */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-7">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileSearch size={19} />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">
                    Test knowledge retrieval
                  </h2>

                  <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-blue-600">
                    RAG Search
                  </span>
                </div>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Test how Nuvqora searches your uploaded documents and
                  identifies relevant information.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={searchQuery}
                  onChange={(event) =>
                    setSearchQuery(event.target.value)
                  }
                  placeholder="Ask a question about your uploaded documents..."
                  className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <button
                type="submit"
                disabled={searching || !searchQuery.trim()}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {searching && (
                  <Loader2 size={16} className="animate-spin" />
                )}

                {searching ? "Searching..." : "Search knowledge"}
              </button>
            </form>

            {!searchResults && !searching && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold text-slate-400">
                  Try an example:
                </span>

                {[
                  "What services do we offer?",
                  "What is our cancellation policy?",
                  "How can customers contact us?",
                ].map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setSearchQuery(example)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-medium text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {example}
                  </button>
                ))}
              </div>
            )}

            {/* Search results */}
            {searchResults && (
              <div className="mt-7 border-t border-slate-100 pt-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      Retrieval results
                    </h3>

                    <p className="mt-1 text-[10px] text-slate-400">
                      Results matching your search query
                    </p>
                  </div>

                  <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700">
                    {searchResults.total_results} results found
                  </span>
                </div>

                {searchResults.results.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 py-9 text-center">
                    <Search
                      size={24}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="text-sm font-semibold text-slate-700">
                      No matching knowledge found
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Try another question or upload more relevant
                      documents.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {searchResults.results.map((result, index) => (
                      <div
                        key={result.chunk_id}
                        className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-200"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                              <FileText size={15} />
                            </div>

                            <div className="min-w-0">
                              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                Result {index + 1}
                              </p>

                              <h4 className="mt-1 break-words text-sm font-bold text-slate-800">
                                {result.document_title}
                              </h4>

                              {result.filename && (
                                <p className="mt-1 break-all text-[10px] text-slate-400">
                                  {result.filename}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-right">
                            <p className="text-sm font-bold text-emerald-700">
                              {(result.similarity * 100).toFixed(1)}%
                            </p>

                            <p className="text-[9px] font-medium text-emerald-600">
                              Similarity
                            </p>
                          </div>
                        </div>

                        {result.content && (
                          <div className="mt-4 rounded-lg bg-slate-50 p-3">
                            <p className="whitespace-pre-wrap text-xs leading-6 text-slate-600">
                              {result.content}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Document library */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                <BookOpen size={19} />
              </div>

              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Document library
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Manage the documents connected to your AI assistant.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-semibold text-slate-500">
                {documents.length} documents
              </span>

              <button
                type="button"
                onClick={() => void loadDocuments()}
                disabled={loading}
                title="Refresh documents"
                aria-label="Refresh documents"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-blue-600 disabled:opacity-50"
              >
                <RefreshCw
                  size={15}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Loader2 size={22} className="animate-spin" />
              </div>

              <p className="mt-4 text-sm font-medium text-slate-600">
                Loading your documents...
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Retrieving your knowledge library
              </p>
            </div>
          ) : documents.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Upload size={26} />
              </div>

              <h3 className="mt-5 text-base font-bold text-slate-900">
                Your knowledge library is empty
              </h3>

              <p className="mt-2 max-w-sm text-xs leading-6 text-slate-500">
                Upload your first PDF or TXT document to start
                building the knowledge base that powers Nuvqora's
                responses.
              </p>

              <button
                type="button"
                onClick={openFilePicker}
                disabled={uploading}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50"
              >
                <Plus size={16} />
                Upload your first document
              </button>
            </div>
          ) : (
            <>
              {/* Desktop column headings */}
              <div className="hidden grid-cols-[minmax(0,1.7fr)_minmax(110px,0.7fr)_minmax(100px,0.6fr)_minmax(140px,0.8fr)] gap-4 border-b border-slate-100 bg-slate-50/70 px-7 py-3 lg:grid">
                <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-slate-400">
                  Document
                </span>

                <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-slate-400">
                  Processing
                </span>

                <span className="text-[9px] font-bold uppercase tracking-[0.13em] text-slate-400">
                  Visibility
                </span>

                <span className="text-right text-[9px] font-bold uppercase tracking-[0.13em] text-slate-400">
                  Actions
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {documents.map((document) => {
                  const busy = processingId === document.id;

                  return (
                    <div
                      key={document.id}
                      className="group px-5 py-5 transition hover:bg-slate-50/70 sm:px-7"
                    >
                      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(110px,0.7fr)_minmax(100px,0.6fr)_minmax(140px,0.8fr)] lg:items-center lg:gap-4">
                        {/* Document details */}
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-600">
                            <FileText size={20} />
                          </div>

                          <div className="min-w-0">
                            <h3 className="break-words text-sm font-bold text-slate-800">
                              {document.title}
                            </h3>

                            <p className="mt-1 break-all text-[10px] text-slate-400">
                              {document.original_filename ||
                                document.source_type}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
                              <span>
                                Added {formatDate(document.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Processing status */}
                        <div className="flex items-center gap-2 lg:block">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 lg:hidden">
                            Processing:
                          </span>

                          <StatusBadge status={document.status} />
                        </div>

                        {/* Visibility */}
                        <div className="flex items-center gap-2 lg:block">
                          <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 lg:hidden">
                            Visibility:
                          </span>

                          {document.is_public ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-2.5 py-1.5 text-[10px] font-semibold text-blue-700">
                              <Globe size={12} />
                              Public
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-600">
                              <Lock size={12} />
                              Private
                            </span>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 lg:justify-end">
                          {isAdmin && (
                            <button
                              type="button"
                              disabled={
                                busy ||
                                document.status !== "completed"
                              }
                              onClick={() =>
                                void handleVisibility(document)
                              }
                              title={
                                document.status !== "completed"
                                  ? "Only completed documents can be published"
                                  : document.is_public
                                    ? "Make document private"
                                    : "Publish document"
                              }
                              className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-[10px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                document.is_public
                                  ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                              }`}
                            >
                              {busy ? (
                                <Loader2
                                  size={13}
                                  className="animate-spin"
                                />
                              ) : document.is_public ? (
                                <Lock size={13} />
                              ) : (
                                <Globe size={13} />
                              )}

                              {document.is_public
                                ? "Unpublish"
                                : "Publish"}
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void handleDelete(document)
                            }
                            title="Delete document"
                            aria-label={`Delete ${document.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {busy ? (
                              <Loader2
                                size={14}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2 size={14} />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* Footer information */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
              <ShieldCheck size={17} />
            </div>

            <div>
              <p className="text-xs font-bold text-slate-700">
                Knowledge processing
              </p>

              <p className="mt-1 text-[10px] leading-5 text-slate-400">
                PDF and TXT files · Maximum 10 MB · Documents are
                processed into searchable knowledge chunks.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Knowledge workspace
          </div>
        </section>
      </div>
    </div>
  );
}

/* ---------------------------------------------
   STATISTICS CARD
---------------------------------------------- */

function StatCard({
  icon,
  label,
  value,
  description,
  color,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  description: string;
  color: "blue" | "emerald" | "indigo" | "amber";
}) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-slate-500">
            {label}
          </p>

          <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colorClasses[color]}`}
        >
          {icon}
        </div>
      </div>

      <p className="mt-2 truncate text-[10px] text-slate-400">
        {description}
      </p>
    </div>
  );
}

/* ---------------------------------------------
   SMALL FEATURE NOTE
---------------------------------------------- */

function FeatureNote({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <Check size={10} strokeWidth={3} />
      </div>

      <span className="text-[10px] font-medium text-slate-500">
        {label}
      </span>
    </div>
  );
}

/* ---------------------------------------------
   DOCUMENT PROCESSING STATUS
---------------------------------------------- */

function StatusBadge({ status }: { status: string }) {
  const styles: Record<
    string,
    {
      label: string;
      className: string;
      icon: ReactNode;
    }
  > = {
    completed: {
      label: "Completed",
      className:
        "border-emerald-100 bg-emerald-50 text-emerald-700",
      icon: <CheckCircle2 size={12} />,
    },

    failed: {
      label: "Failed",
      className: "border-red-100 bg-red-50 text-red-700",
      icon: <AlertCircle size={12} />,
    },

    processing: {
      label: "Processing",
      className:
        "border-amber-100 bg-amber-50 text-amber-700",
      icon: <Loader2 size={12} className="animate-spin" />,
    },

    pending: {
      label: "Pending",
      className:
        "border-amber-100 bg-amber-50 text-amber-700",
      icon: <Clock size={12} />,
    },
  };

  const config = styles[status] ?? {
    label: status,
    className: "border-slate-200 bg-slate-100 text-slate-600",
    icon: <Clock size={12} />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[10px] font-semibold ${config.className}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
}
