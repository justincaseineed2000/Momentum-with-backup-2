import type { Subject } from "@/lib/store";
import { uid, makeTrackers, type CustomTrackerDef } from "@/lib/store";

// Minimal CSV / TSV parser (Excel "Save as CSV" or copy-paste from a sheet).
// Expected columns: Subject, Chapter  (header row optional, extra columns ignored)
function splitRows(text: string): string[][] {
  const clean = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!clean) return [];
  const delimiter = clean.includes("\t") ? "\t" : ",";
  return clean
    .split("\n")
    .map((line) => {
      if (delimiter === "\t") return line.split("\t");
      const out: string[] = [];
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
          out.push(cur);
          cur = "";
        } else {
          cur += ch;
        }
      }
      out.push(cur);
      return out;
    })
    .map((cells) => cells.map((c) => c.trim()));
}

export type ImportResult = {
  subjects: Subject[];
  addedSubjects: number;
  addedChapters: number;
  skipped: number;
};

export function parseChapterSheet(
  text: string,
  existing: Subject[],
  customTrackers: CustomTrackerDef[],
): ImportResult {
  const rows = splitRows(text);
  const subjects: Subject[] = existing.map((s) => ({ ...s, chapters: [...s.chapters] }));
  let addedSubjects = 0;
  let addedChapters = 0;
  let skipped = 0;

  const palette = ["#0f766e", "#b45309", "#7c3aed", "#be123c", "#0369a1", "#4d7c0f"];

  rows.forEach((cells, index) => {
    const subjectName = (cells[0] ?? "").trim();
    const chapterName = (cells[1] ?? "").trim();
    if (!subjectName || !chapterName) {
      if (index === 0 && /subject/i.test(subjectName)) return; // header row
      skipped++;
      return;
    }
    if (index === 0 && /subject/i.test(subjectName) && /chapter/i.test(chapterName)) return;

    let subject = subjects.find((s) => s.name.toLowerCase() === subjectName.toLowerCase());
    if (!subject) {
      subject = {
        id: uid("sub"),
        name: subjectName,
        color: palette[subjects.length % palette.length],
        chapters: [],
      };
      subjects.push(subject);
      addedSubjects++;
    }
    const dupe = subject.chapters.some((c) => c.name.toLowerCase() === chapterName.toLowerCase());
    if (dupe) {
      skipped++;
      return;
    }
    subject.chapters.push({
      id: uid("chp"),
      name: chapterName,
      trackers: makeTrackers(customTrackers),
    });
    addedChapters++;
  });

  return { subjects, addedSubjects, addedChapters, skipped };
}

export const SAMPLE_SHEET = `Subject,Chapter
Mathematics,Real Numbers
Mathematics,Polynomials
Mathematics,Trigonometry
Physics,Motion in a Straight Line
Physics,Laws of Motion
Chemistry,Atoms and Molecules
Chemistry,Periodic Table`;