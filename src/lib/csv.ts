export interface ParsedChapters {
  titles: string[];
  error: string | null;
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur);
  return cells.map((c) => c.trim());
}

function isHeaderCell(cell: string): boolean {
  return /^(chapter|chapters|title|name|topic|subject|no|s\.?no|index|#)$/i.test(cell.trim());
}

export function parseChapterFile(input: string, filename = ""): ParsedChapters {
  const text = input.replace(/^\uFEFF/, "");
  if (!text.trim()) {
    return { titles: [], error: "The file is empty." };
  }

  const isTsv = /\.tsv$/i.test(filename);
  const isCsv = /\.csv$/i.test(filename);
  const isXlsx = /\.(xlsx|xls)$/i.test(filename);

  if (isXlsx) {
    return {
      titles: [],
      error:
        "Excel (.xlsx) files can't be read directly. In Excel choose File → Save As → CSV, then import the .csv file.",
    };
  }

  const rawLines = text.split(/\r?\n/);
  const lines = rawLines.map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) {
    return { titles: [], error: "No readable rows found in the file." };
  }

  const delimiter = isTsv ? "\t" : isCsv ? "," : null;

  const rows: string[][] = lines.map((line) => {
    if (delimiter) return splitCsvLine(line).map((c) => c.replace(/^"|"$/g, "").trim());
    if (line.includes("\t")) return line.split("\t").map((c) => c.trim());
    if (line.includes(",")) return splitCsvLine(line);
    return [line.trim()];
  });

  const titles: string[] = [];
  const seen = new Set<string>();

  for (const cells of rows) {
    const meaningful = cells.filter((c) => c.length > 0);
    if (meaningful.length === 0) continue;

    let candidate: string | null = null;
    for (const cell of meaningful) {
      if (isHeaderCell(cell)) continue;
      if (/^\d+$/.test(cell)) continue;
      candidate = cell;
      break;
    }
    if (!candidate) continue;

    const key = candidate.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    titles.push(candidate);
  }

  if (titles.length === 0) {
    return {
      titles: [],
      error:
        "No chapter names found. Make sure the first column contains chapter titles (one per row).",
    };
  }

  return { titles, error: null };
}