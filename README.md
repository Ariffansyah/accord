<p align="center">
  <img src="public/logo-wordmark.png" alt="Accord" width="320">
</p>

<p align="center">
  An automated change request manager for solo operators.<br>
  Every client request is checked against the signed Statement of Work before it becomes unpaid work.
</p>

---

## What it does

You run every client project yourself, which means you also run every scope conversation yourself. Accord takes that job.

A request comes in. Accord searches the signed SOW for the clauses that actually bear on it, decides whether the work is already covered, and quotes the contract language back to you word for word. If it is not covered, you get an hours estimate priced at your rate and a drafted reply you can send. Approved out-of-scope work turns into a billable line item on its own.

The point is not to argue with clients. It is to make sure you notice the conversation is happening.

## Screens

| Route       | What lives there                                                                 |
| ----------- | -------------------------------------------------------------------------------- |
| `/`         | Incoming requests, the scope verdict for each, and the decision pane              |
| `/sow`      | Projects and their contracts. Upload a PDF or paste the text                      |
| `/invoices` | Approved out-of-scope work grouped by project, priced and ready to invoice        |
| `/settings` | Business name, hourly rate, currency                                              |

## How it works

```
client request
      |
      v
  embed the request        (gemini-embedding-001, 1536 dims)
      |
      v
  nearest SOW clauses      (Postgres + pgvector, cosine, scoped to one project)
      |
      v
  in scope or not?         (Groq, llama-3.3-70b-versatile, JSON mode, temp 0)
      |
      v
  verdict + cited clauses + hours estimate  ->  change_requests
```

The verdict runs at temperature 0 so the same request and the same contract give the same answer twice. Reply drafting runs a little warmer, since that one is prose.

Uploaded PDFs are read for their text and thrown away. Nothing is stored except the clauses themselves.

## Security model

There is no Row Level Security, because there is nothing for it to protect. The database is unreachable from the browser:

```sql
revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public
  revoke all on tables from anon, authenticated;
```

The second statement is the one people forget. Supabase re-grants `anon` and `authenticated` on every new table by default, so without it the door reopens on your next migration.

Every query runs server side under the service role, in Server Components and Server Actions. There is no browser Supabase client anywhere in this codebase, and no `NEXT_PUBLIC_` variable holds anything sensitive. All four forms work with JavaScript disabled.

## Setup

Requires Node 22 or newer, a Supabase project, a Groq key, and a Google AI Studio key.

```bash
pnpm install
cp .env.example .env.local   # then fill it in
```

Run `supabase/schema.sql` in the Supabase SQL editor. It is safe to re-run.

```bash
pnpm dev
```

### Environment

| Variable                    | Where to get it                                        |
| --------------------------- | ------------------------------------------------------ |
| `SUPABASE_URL`              | Supabase project settings                              |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project settings. Never expose this           |
| `GROQ_API_KEY`              | console.groq.com                                       |
| `ACCORD_EMBEDDING_KEY`      | aistudio.google.com                                    |

The embedding key is deliberately not called `GEMINI_API_KEY`. A variable exported in your shell beats `.env.local`, and a stray empty `GEMINI_API_KEY` elsewhere on your machine will silently shadow the real one.

## Intake API

Point your inbox automation, form, or webhook at this route.

```bash
curl -X POST http://localhost:3000/api/evaluate-scope \
  -H 'Content-Type: application/json' \
  -d '{
    "projectId": "uuid-of-the-project",
    "clientName": "Dana Whitfield",
    "request": "Can you also build us a native iOS app?"
  }'
```

```json
{
  "id": "41828adc-7aba-49f4-9970-4b6526540ee4",
  "verdict": "out_of_scope",
  "confidence": 1,
  "rationale": "The SOW explicitly excludes work beyond the 5-page Webflow marketing website. Building a native iOS app is not a listed deliverable.",
  "cited_chunks": [
    "The objective of this project is to design and develop a modern, responsive, 5-page marketing website for Apex Consulting on the Webflow platform."
  ],
  "estimated_hours": 40
}
```

## Layout

```
app/
  (dashboard)/          dashboard, sow, invoices, settings
  api/evaluate-scope/   machine intake
  actions.ts            every server action
lib/
  scope.ts              retrieve, adjudicate, persist. Both prompts live here
  rag.ts                embeddings and pgvector search
  chunk.ts              SOW splitting and PDF text normalisation
  queries.ts            reads shared across pages
  supabase.ts           service role client
  env.ts                one place every secret is read from
supabase/schema.sql     tables, indexes, migrations, lockdown
```

## Tests

```bash
pnpm test
```

Covers the parts that fail quietly: contract chunking, and rebuilding paragraph breaks from PDF text that arrives hard-wrapped with no blank lines. Get that wrong and clauses get cut mid-sentence, retrieval degrades, and nothing throws.

## Stack

Next.js App Router, React Server Components, Tailwind CSS v4, Supabase with pgvector, Groq, Gemini embeddings, unpdf.
