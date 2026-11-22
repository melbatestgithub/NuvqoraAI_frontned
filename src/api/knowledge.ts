import api from "./client";
import type {
  KnowledgeListResponse,
  KnowledgeUploadResponse,
  KnowledgeDocument,
  KnowledgeSearchResponse,
} from "../types";

export const knowledgeApi = {
  async list(): Promise<KnowledgeListResponse> {
    const response = await api.get<KnowledgeListResponse>("/knowledge");
    return response.data;
  },

  async upload(file: File): Promise<KnowledgeUploadResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.post<KnowledgeUploadResponse>(
      "/knowledge/upload",
      formData
    );
    return response.data;
  },

  async get(id: string): Promise<KnowledgeDocument> {
    const response = await api.get<KnowledgeDocument>(`/knowledge/${id}`);
    return response.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`/knowledge/${id}`);
  },

  async publish(id: string): Promise<void> {
    await api.patch(`/knowledge/${id}/publish`);
  },

  async unpublish(id: string): Promise<void> {
    await api.patch(`/knowledge/${id}/unpublish`);
  },

  async search(
    query: string,
    topK = 5
  ): Promise<KnowledgeSearchResponse> {
    const response = await api.post<KnowledgeSearchResponse>(
      "/knowledge/search",
      { query, top_k: topK }
    );
    return response.data;
  },
};