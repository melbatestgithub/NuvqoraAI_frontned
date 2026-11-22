
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

const guestApi = axios.create({
  baseURL: `${API_BASE_URL.replace(/\/$/, "")}/guest`,
});

export interface GuestSource {
  document_id: string;
  chunk_id: string;
  document_title: string;
  filename?: string | null;
  similarity: number;
}

export interface GuestMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at?: string;
  sources?: GuestSource[];
  rag_used?: boolean;
  metadata?: {
    sources?: GuestSource[];
    rag_used?: boolean;
    guest?: boolean;
  } | null;
}

export interface GuestSession {
  success: boolean;
  access_token: string;
  token_type: string;
  expires_in: number;
  conversation_id: string;
}

export interface GuestHistory {
  conversation_id: string;
  messages: GuestMessage[];
}

export interface GuestChatResponse {
  success: boolean;
  conversation_id: string;
  user_message: string;
  assistant_message: string;
  rag_used: boolean;
  sources: GuestSource[];
}

export interface GuestUploadResponse {
  success: boolean;
  conversation_id: string;

  ingestion?: {
    success?: boolean;
    document_id?: string;
    title?: string;
    filename?: string;
    status?: string;
    total_chunks?: number;
    message?: string;
  };

  document?: {
    document_id?: string;
    title?: string;
    filename?: string;
    status?: string;
    total_chunks?: number;
  };

  document_id?: string;
  title?: string;
  filename?: string;
  status?: string;
  total_chunks?: number;
  message?: string;
}

export type GuestStreamEvent =
  | {
      type: "start";
      conversation_id: string;
    }
  | {
      type: "sources";
      sources: GuestSource[];
      rag_used: boolean;
    }
  | {
      type: "token";
      content: string;
    }
  | {
      type: "complete";
      conversation_id: string;
      assistant_message: string;
      sources: GuestSource[];
      rag_used: boolean;
    }
  | {
      type: "error";
      message: string;
    };

type GuestStreamHandler = (event: GuestStreamEvent) => void;

function guestHeaders() {
  const token = sessionStorage.getItem("kady_guest_token");

  if (!token) {
    throw new Error("Guest session is missing.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
}

export async function createGuestSession() {
  const response = await guestApi.post<GuestSession>("/sessions");

  sessionStorage.setItem(
    "kady_guest_token",
    response.data.access_token
  );

  sessionStorage.setItem(
    "kady_guest_conversation",
    response.data.conversation_id
  );

  return response.data;
}

export async function sendGuestMessage(message: string) {
  const response = await guestApi.post<GuestChatResponse>(
    "/message",
    { message },
    {
      headers: guestHeaders(),
    }
  );

  return response.data;
}

export async function streamGuestMessage(
  message: string,
  onEvent: GuestStreamHandler,
  signal?: AbortSignal
): Promise<void> {
  const token = sessionStorage.getItem("kady_guest_token");

  if (!token) {
    throw new Error("Guest session is missing. Please start a new session.");
  }

  const response = await fetch(
    `${API_BASE_URL.replace(/\/$/, "")}/guest/message/stream`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message }),
      signal,
    }
  );

  if (response.status === 401) {
    throw new Error(
      "Your guest session is invalid or has expired. Please start a new session."
    );
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null);

    throw new Error(
      errorBody?.detail || "Unable to connect to Kady."
    );
  }

  if (!response.body) {
    throw new Error("Your browser does not support response streaming.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  const processEvent = (rawEvent: string) => {
    const data = rawEvent
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trimStart())
      .join("\n");

    if (!data) return;

    let event: GuestStreamEvent;

    try {
      event = JSON.parse(data) as GuestStreamEvent;
    } catch {
      return;
    }

    if (event.type === "error") {
      throw new Error(event.message || "Kady could not process your message.");
    }

    onEvent(event);
  };

  try {
    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() ?? "";

      for (const rawEvent of events) {
        processEvent(rawEvent);
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processEvent(buffer);
    }
  } finally {
    reader.releaseLock();
  }
}

export async function uploadGuestDocument(file: File) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await guestApi.post<GuestUploadResponse>(
    "/upload",
    formData,
    {
      headers: guestHeaders(),
    }
  );

  return response.data;
}

export async function getGuestHistory() {
  const response = await guestApi.get<GuestHistory>(
    "/history",
    {
      headers: guestHeaders(),
    }
  );

  return response.data;
}

export function clearGuestSession() {
  sessionStorage.removeItem("kady_guest_token");
  sessionStorage.removeItem("kady_guest_conversation");
}
        