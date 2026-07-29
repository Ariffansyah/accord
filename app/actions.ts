"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { chunkSow, normalizePdfText } from "@/lib/chunk";
import { embedBatch } from "@/lib/rag";
import {
  draftClientReply,
  evaluateAndStore,
  MAX_REQUEST_CHARS,
} from "@/lib/scope";
import { getSettings } from "@/lib/queries";
import type { ChangeRequest, RequestStatus } from "@/lib/types";

function text(form: FormData, key: string): string {
  return String(form.get(key) ?? "").trim();
}

function required(form: FormData, key: string, label: string): string {
  const value = text(form, key);
  if (!value) throw new Error(`${label} is required`);
  return value;
}

export async function createProject(form: FormData) {
  const { error } = await supabase.from("projects").insert({
    name: required(form, "name", "Project name"),
    client_name: required(form, "client_name", "Client name"),
    client_email: text(form, "client_email") || null,
  });

  if (error) throw new Error(`Could not create project: ${error.message}`);
  revalidatePath("/sow");
}

export async function deleteProject(form: FormData) {
  const id = required(form, "id", "Project");
  const { error } = await supabase.from("projects").delete().eq("id", id);

  if (error) throw new Error(`Could not delete project: ${error.message}`);
  revalidatePath("/sow");
  revalidatePath("/");
}

const MAX_PDF_BYTES = 10 * 1024 * 1024;

async function readPdf(file: File): Promise<string> {
  if (file.type !== "application/pdf") {
    throw new Error("Only PDF files can be uploaded");
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new Error("PDF must be under 10 MB");
  }

  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
  const { text: extracted } = await extractText(pdf, { mergePages: true });

  const body = normalizePdfText(extracted);
  if (!body) {
    throw new Error(
      "No text found in that PDF. Scanned documents need OCR before Accord can read them.",
    );
  }
  return body;
}

export async function ingestSow(form: FormData) {
  const projectId = required(form, "project_id", "Project");
  const replace = form.get("replace") === "on";
  const upload = form.get("pdf");

  const body =
    upload instanceof File && upload.size > 0
      ? await readPdf(upload)
      : required(form, "body", "SOW text or a PDF upload");

  const chunks = chunkSow(body);
  if (!chunks.length) throw new Error("Nothing to ingest");

  const vectors = await embedBatch(chunks);

  if (replace) {
    const { error } = await supabase
      .from("sow_chunks")
      .delete()
      .eq("project_id", projectId);
    if (error) throw new Error(`Could not clear old SOW: ${error.message}`);
  }

  const { error } = await supabase.from("sow_chunks").insert(
    chunks.map((content, i) => ({
      project_id: projectId,
      content,
      embedding: vectors[i],
    })),
  );

  if (error) throw new Error(`Could not store SOW: ${error.message}`);

  revalidatePath("/sow");
  revalidatePath("/");

  const source =
    upload instanceof File && upload.size > 0 ? upload.name : "pasted text";
  redirect(
    `/sow?indexed=${chunks.length}&source=${encodeURIComponent(source)}`,
  );
}

export async function submitRequest(form: FormData) {
  const request = required(form, "body", "Request");
  if (request.length > MAX_REQUEST_CHARS) {
    throw new Error(`Request must be under ${MAX_REQUEST_CHARS} characters`);
  }

  await evaluateAndStore(
    required(form, "project_id", "Project"),
    required(form, "client_name", "Client name"),
    request,
  );

  revalidatePath("/");
}

export async function decideRequest(form: FormData) {
  const id = required(form, "id", "Request");
  const status = text(form, "status") as RequestStatus;

  if (status !== "approved" && status !== "declined") {
    throw new Error(`Unsupported status: ${status}`);
  }

  const { error } = await supabase
    .from("change_requests")
    .update({ status })
    .eq("id", id);

  if (error) throw new Error(`Could not update request: ${error.message}`);

  revalidatePath("/");
  revalidatePath("/invoices");
}

export async function draftReply(form: FormData) {
  const id = required(form, "id", "Request");

  const [{ data, error }, settings] = await Promise.all([
    supabase
      .from("change_requests")
      .select("*, projects(name, client_email)")
      .eq("id", id)
      .single(),
    getSettings(),
  ]);

  if (error) throw new Error(`Could not load request: ${error.message}`);

  const draft = await draftClientReply(
    data as ChangeRequest,
    settings.business_name,
    settings.hourly_rate,
    settings.currency,
  );

  const { error: saveError } = await supabase
    .from("change_requests")
    .update({ reply_draft: draft })
    .eq("id", id);

  if (saveError) throw new Error(`Could not save draft: ${saveError.message}`);
  revalidatePath("/");
}

export async function markInvoiced(form: FormData) {
  const projectId = required(form, "project_id", "Project");

  const { error } = await supabase
    .from("change_requests")
    .update({ invoiced_at: new Date().toISOString() })
    .eq("project_id", projectId)
    .eq("status", "approved")
    .eq("verdict", "out_of_scope")
    .is("invoiced_at", null);

  if (error) throw new Error(`Could not mark invoiced: ${error.message}`);
  revalidatePath("/invoices");
}

export async function saveSettings(form: FormData) {
  const rate = Number(text(form, "hourly_rate"));
  if (!Number.isFinite(rate) || rate < 0) {
    throw new Error("Hourly rate must be a positive number");
  }

  const { error } = await supabase
    .from("settings")
    .update({
      business_name: text(form, "business_name"),
      hourly_rate: rate,
      currency: required(form, "currency", "Currency")
        .toUpperCase()
        .slice(0, 3),
      updated_at: new Date().toISOString(),
    })
    .eq("id", true);

  if (error) throw new Error(`Could not save settings: ${error.message}`);
  revalidatePath("/settings");
  revalidatePath("/invoices");

  redirect("/settings?saved=1");
}
