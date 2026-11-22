
export interface User {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  created_at?: string;
  is_admin: boolean;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

export interface Conversation {
  id: string;
  title: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceReference[];
}

export interface SourceReference {
  document_id: string;
  chunk_id: string;
  document_title: string;
  filename?: string | null;
  similarity: number;
}

export interface ChatResponse {
  success: boolean;
  conversation_id: string;
  user_message: string;
  assistant_message: string;
  sources: SourceReference[];
}

export interface ConversationHistory {
  conversation_id: string;
  messages: ChatMessage[];
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  source_type: string;
  original_filename: string | null;
  status: string;
  created_at: string;
  total_chunks?: number;
  is_public: boolean;
}

export interface KnowledgeListResponse {
  total: number;
  documents: KnowledgeDocument[];
}

export interface KnowledgeUploadResponse {
  id: string;
  title: string;
  filename: string;
  status: string;
  total_chunks: number;
  message: string;
}

export interface KnowledgeSearchResult {
  chunk_id: string;
  document_id: string;
  document_title: string;
  filename: string | null;
  content: string;
  chunk_index: number;
  similarity: number;
  metadata: Record<string, unknown> | null;
}

export interface KnowledgeSearchResponse {
  query: string;
  total_results: number;
  results: KnowledgeSearchResult[];
}
