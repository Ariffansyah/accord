export type Verdict = "in_scope" | "out_of_scope";
export type RequestStatus = "pending" | "approved" | "declined";

export type Project = {
  id: string;
  name: string;
  client_name: string;
  client_email: string | null;
  created_at: string;
};

export type SowChunk = {
  id: string;
  content: string;
  similarity: number;
};

export type ChangeRequest = {
  id: string;
  project_id: string;
  client_name: string;
  body: string;
  verdict: Verdict | null;
  confidence: number | null;
  rationale: string | null;
  cited_chunks: string[] | null;
  estimated_hours: number | null;
  status: RequestStatus;
  invoiced_at: string | null;
  reply_draft: string | null;
  created_at: string;
  projects: { name: string; client_email: string | null } | null;
};

export type Settings = {
  business_name: string;
  hourly_rate: number;
  currency: string;
};

export type ScopeAnalysis = {
  verdict: Verdict;
  confidence: number;
  rationale: string;
  cited_chunks: string[];
  estimated_hours: number;
};
