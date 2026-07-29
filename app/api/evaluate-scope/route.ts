import { NextResponse } from "next/server";
import { evaluateAndStore, MAX_REQUEST_CHARS } from "@/lib/scope";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { projectId, clientName, request } = (body ?? {}) as Record<
    string,
    unknown
  >;

  if (typeof projectId !== "string" || !UUID.test(projectId)) {
    return NextResponse.json(
      { error: "projectId must be a UUID" },
      { status: 400 },
    );
  }
  if (
    typeof request !== "string" ||
    !request.trim() ||
    request.length > MAX_REQUEST_CHARS
  ) {
    return NextResponse.json(
      {
        error: `request must be a non-empty string under ${MAX_REQUEST_CHARS} chars`,
      },
      { status: 400 },
    );
  }

  try {
    const result = await evaluateAndStore(
      projectId,
      typeof clientName === "string" && clientName.trim()
        ? clientName.trim()
        : "Unknown",
      request,
    );
    return NextResponse.json(result);
  } catch (err) {
    console.error("[evaluate-scope]", err);
    return NextResponse.json({ error: "Evaluation failed" }, { status: 502 });
  }
}
