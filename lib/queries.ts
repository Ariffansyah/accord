import "server-only";
import { supabase } from "@/lib/supabase";
import type { ChangeRequest, Project, Settings } from "@/lib/types";

export async function getProjects(): Promise<Project[]> {
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Could not load projects: ${error.message}`);
  return data ?? [];
}

export async function getRecentRequests(limit = 50): Promise<ChangeRequest[]> {
  const { data, error } = await supabase
    .from("change_requests")
    .select("*, projects(name, client_email)")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Could not load requests: ${error.message}`);
  return (data ?? []) as ChangeRequest[];
}

export async function getSettings(): Promise<Settings> {
  const { data, error } = await supabase
    .from("settings")
    .select("business_name, hourly_rate, currency")
    .eq("id", true)
    .single();

  if (error) throw new Error(`Could not load settings: ${error.message}`);

  return { ...data, hourly_rate: Number(data.hourly_rate) };
}

export async function getBillableWork(): Promise<ChangeRequest[]> {
  const { data, error } = await supabase
    .from("change_requests")
    .select("*, projects(name, client_email)")
    .eq("status", "approved")
    .eq("verdict", "out_of_scope")
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Could not load billable work: ${error.message}`);
  return (data ?? []).map((r) => ({
    ...r,
    estimated_hours: Number(r.estimated_hours ?? 0),
  })) as ChangeRequest[];
}
