import "server-only";
import Groq from "groq-sdk";
import { supabase } from "@/lib/supabase";
import { retrieveSowChunks } from "@/lib/rag";
import type { ChangeRequest, ScopeAnalysis, SowChunk } from "@/lib/types";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export const MAX_REQUEST_CHARS = 8000;

const SYSTEM_PROMPT = `You are Accord, a contract scope adjudicator working for a solo consultant.

You are given verbatim excerpts from a signed Statement of Work (SOW) and one incoming client request. Decide whether the request is already covered by the SOW.

Rules:
- Judge ONLY against the excerpts provided. Never assume unstated deliverables are included.
- Silence is not inclusion. If the SOW does not clearly cover the work, it is out_of_scope.
- Vague requests that could be read either way are out_of_scope with low confidence, since the consultant will clarify with the client.
- Quote the SOW verbatim in cited_chunks. Do not paraphrase, do not invent clauses.
- estimated_hours is your best-effort delivery estimate for the requested work; use 0 when in_scope.
- rationale is two sentences maximum, written so it can be pasted into a client email. Be factual and neutral, never accusatory.
- Write like a person, not a chatbot. No em dashes, no semicolons joining clauses, no "delve", "leverage", "seamless", "robust", "it's worth noting". Short sentences beat decorated ones.

Respond with JSON only, matching exactly:
{"verdict":"in_scope"|"out_of_scope","confidence":0.0-1.0,"rationale":string,"cited_chunks":string[],"estimated_hours":number}`;

function buildUserPrompt(chunks: SowChunk[], request: string): string {
  const sow = chunks.length
    ? chunks.map((c, i) => `[Excerpt ${i + 1}]\n${c.content}`).join("\n\n")
    : "(No SOW excerpts matched this request.)";

  return `SOW EXCERPTS\n${sow}\n\nCLIENT REQUEST\n${request}`;
}

export async function evaluateAndStore(
  projectId: string,
  clientName: string,
  request: string,
): Promise<ScopeAnalysis & { id: string }> {
  const chunks = await retrieveSowChunks(projectId, request);

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: buildUserPrompt(chunks, request) },
    ],
  });

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Groq returned an empty completion");

  const analysis = JSON.parse(raw) as ScopeAnalysis;
  if (analysis.verdict !== "in_scope" && analysis.verdict !== "out_of_scope") {
    throw new Error(`Groq returned an unusable verdict: ${raw}`);
  }

  const { data, error } = await supabase
    .from("change_requests")
    .insert({
      project_id: projectId,
      client_name: clientName,
      body: request,
      verdict: analysis.verdict,
      confidence: analysis.confidence,
      rationale: analysis.rationale,
      cited_chunks: analysis.cited_chunks ?? [],
      estimated_hours: analysis.estimated_hours ?? 0,
    })
    .select("id")
    .single();

  if (error) throw new Error(`Insert failed: ${error.message}`);
  return { id: data.id, ...analysis };
}

const REPLY_PROMPT = `You are drafting an email that a solo consultant will send to their client, in the consultant's own voice.

Rules:
- Plain text. No markdown, and no placeholders like [Name] or [Your Name], because you are given the real names. Use them.
- Write like a person, not a chatbot. Never use an em dash. Avoid "delve", "leverage", "seamless", "robust", "streamline", "reach out", "circle back", "I hope this email finds you well". Plain short sentences only.
- Open with a greeting to the client contact and close with the consultant's name.
- Warm and collaborative, never defensive or accusatory. The client is not doing anything wrong by asking.
- Anchor the decision in the SOW as a shared reference the two of you agreed on, not as a rule being enforced on them.
- The request came from the client, so call it "your request" or name the work directly. Never "our request".
- When the work is out of scope and accepted: state the additional hours and cost plainly, and say an addendum will follow.
- When the work is declined: say so kindly, explain briefly, and offer a next step (revisit later, separate engagement, or a smaller alternative).
- When the work is already in scope: simply confirm it and say when you will pick it up.
- 120 words maximum. Output only the email body, with no subject line and no commentary.`;

export async function draftClientReply(
  request: ChangeRequest,
  consultantName: string,
  hourlyRate: number,
  currency: string,
): Promise<string> {
  const cost = (request.estimated_hours ?? 0) * hourlyRate;

  const context = [
    `Client contact: ${request.client_name}`,
    `Project: ${request.projects?.name ?? "the project"}`,
    `Consultant: ${consultantName || "the consultant"}`,
    `Their request: ${request.body}`,
    `Scope verdict: ${request.verdict === "out_of_scope" ? "NOT covered by the SOW" : "covered by the SOW"}`,
    `Your decision: ${request.status}`,
    `Reasoning: ${request.rationale ?? "n/a"}`,
    request.verdict === "out_of_scope"
      ? `Additional effort: ${request.estimated_hours ?? 0} hours at ${hourlyRate} ${currency} = ${cost.toFixed(2)} ${currency}`
      : "No additional cost.",
    request.cited_chunks?.length
      ? `Relevant SOW language: ${request.cited_chunks.join(" | ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.4, // a little warmth; the verdict itself stays at 0
    messages: [
      { role: "system", content: REPLY_PROMPT },
      { role: "user", content: context },
    ],
  });

  const draft = completion.choices[0]?.message?.content?.trim();
  if (!draft) throw new Error("Groq returned an empty draft");
  return draft;
}
