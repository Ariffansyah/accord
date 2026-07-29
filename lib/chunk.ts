const CLAUSE_START =
  /^(\d+(\.\d+)*[.)]?\s|\([a-z0-9]+\)\s|[a-z][.)]\s|section\b|article\b|exhibit\b|schedule\b|appendix\b|[-•*]\s)/i;

export function normalizePdfText(raw: string): string {
  const out: string[] = [];
  let para = "";

  const flush = () => {
    if (para.trim()) out.push(para.trim());
    para = "";
  };

  for (const line of raw.replace(/\r\n?/g, "\n").split("\n")) {
    const l = line.trim();
    if (!l) {
      flush();
      continue;
    }
    if (para && CLAUSE_START.test(l)) flush();
    para = para ? `${para} ${l}` : l;
    if (/[.:;!?]$/.test(l)) flush();
  }

  flush();
  return out.join("\n\n");
}

export function chunkSow(text: string, maxChars = 1200): string[] {
  const chunks: string[] = [];
  let buf = "";

  for (const para of text.split(/\n\s*\n/)) {
    const p = para.trim();
    if (!p) continue;

    if (buf && buf.length + p.length + 2 > maxChars) {
      chunks.push(buf);
      buf = "";
    }

    buf = buf ? `${buf}\n\n${p}` : p;

    while (buf.length > maxChars) {
      chunks.push(buf.slice(0, maxChars));
      buf = buf.slice(maxChars);
    }
  }

  if (buf.trim()) chunks.push(buf);
  return chunks;
}
