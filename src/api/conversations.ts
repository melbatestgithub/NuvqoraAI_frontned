
import api from "./client";
import type {
  Conversation,
  ConversationHistory,
  ChatResponse,
} from "../types";

type StreamEvent =
  | {
      type: "start";
      conversation_id: string;
    }
  | {
      type: "sources";
      sources: ChatResponse["sources"];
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
      sources: ChatResponse["sources"];
      rag_used: boolean;
    }
  | {
      type: "error";
      message: string;
    };

type StreamEventHandler = (event: StreamEvent) => void;

export const conversationApi = {
  async list(): Promise<Conversation[]> {
    const response = await api.get<Conversation[]>("/conversations");
    return response.data;
  },

  async sendMessage(
    message: string,
    conversationId?: string
  ): Promise<ChatResponse> {
    const response = await api.post<ChatResponse>(
      "/conversations/message",
      {
        message,
        conversation_id: conversationId ?? null,
      }
    );

    return response.data;
  },

  async streamMessage(
    message: string,
    conversationId: string | undefined,
    onEvent: StreamEventHandler,
    signal?: AbortSignal
  ): Promise<void> {
    const baseURL =
      import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

    const token = localStorage.getItem("kady_token");

    const response = await fetch(
      `${baseURL.replace(/\/$/, "")}/conversations/message/stream`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "text/event-stream",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          message,
          conversation_id: conversationId ?? null,
        }),
        signal,
      }
    );

    if (response.status === 401) {
      localStorage.removeItem("kady_token");
      localStorage.removeItem("kady_user");

      if (!window.location.pathname.startsWith("/login")) {
        window.location.href = "/login";
      }

      throw new Error("Your session has expired. Please sign in again.");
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

      let event: StreamEvent;

      try {
        event = JSON.parse(data) as StreamEvent;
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
  },

  async history(id: string): Promise<ConversationHistory> {
    const response = await api.get<ConversationHistory>(
      `/conversations/${id}/history`
    );

    return response.data;
  },

  async rename(id: string, title: string): Promise<void> {
    await api.patch(`/conversations/${id}`, { title });
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/conversations/${id}`);
  },
};
