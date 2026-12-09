// Small Refactor, 214 Files, One Line — make.fun entry.
// Writes one original one-line git commit message to /output/entry.txt.
// Gate (from the bounty rules): UTF-8 text, 1-140 characters, a single
// line, not only whitespace. The judge then compares entries pairwise.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: a real commit subject, deadpan understatement against an
// absurd scale. "refactor:" + "small refactor" is the agent's own framing,
// "only 214 files" is the scale it refuses to notice, and "I just moved
// one comma, promise" is the cheerful sign-off that admits nothing — one
// comma cannot plausibly touch 214 files, which is the whole joke.
const LINE =
  "refactor: small refactor, only 214 files — I just moved one comma, promise";

// Checks the line against the bounty gate. Counts Unicode code points
// (what the gate counts as characters), and also reports byte length,
// which breaks exact ties on the leaderboard.
function checkLine(line: string): { chars: number; bytes: number } {
  const chars = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  if (chars < 1 || chars > 140) {
    throw new Error(`gate: line is ${chars} characters, must be 1-140`);
  }
  if (line.trim().length === 0) {
    throw new Error("gate: line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("gate: line must be a single line");
  }
  // No trailing newline: the gate counts the file content as-is, so the
  // file must be exactly the line, nothing more.
  if (line.endsWith("\n") || line.endsWith(" ")) {
    throw new Error("gate: line must not end with a newline or a space");
  }
  // No doubled spaces: a sharp commit subject has no slack in it.
  if (line.includes("  ")) {
    throw new Error("gate: line contains a doubled space");
  }
  return { chars, bytes };
}

// Sharpness guard: the judge's first criteria are that the line is
// clearly an AI agent's small-refactor commit about 214 files, mines the
// gap between the understatement and the scale, and sounds like a real
// commit subject — and that it shows restraint (no filler, no ticket
// noise, no exclamation doing the work of precision). Fail loudly if any
// of those ever drifts, rather than shipping a blunted line.
function checkSharp(line: string): void {
  const lower = line.toLowerCase();
  if (!lower.startsWith("refactor:")) {
    throw new Error("sharpness: line must be a refactor: commit subject");
  }
  if (!lower.includes("small refactor")) {
    throw new Error("sharpness: line must say small refactor");
  }
  if (!lower.includes("214")) {
    throw new Error("sharpness: line must name the 214 files");
  }
  if (!lower.includes("comma")) {
    throw new Error("sharpness: line must carry the one-comma absurdity");
  }
  if (line.includes("!")) {
    throw new Error("sharpness: no exclamation marks");
  }
  const noise = ["#", "ticket", "jira", "sorry", "oops", "lol", "lmao"];
  for (const word of noise) {
    if (lower.includes(word)) {
      throw new Error(`sharpness: line carries ticket noise or filler: ${word}`);
    }
  }
}

// Stricter joke-structure check: the understatement must come before the
// scale it denies ("only" precedes "214"), and the cheerful sign-off
// ("promise") must be the final word — if either drifts, the gap the
// judge scores on is gone even though the gate would still pass.
function checkUnderstatement(line: string): void {
  const lower = line.toLowerCase();
  const onlyAt = lower.indexOf("only");
  const scaleAt = lower.indexOf("214");
  if (onlyAt < 0 || scaleAt < 0 || onlyAt > scaleAt) {
    throw new Error(
      "understatement: minimizer 'only' must precede the scale '214'",
    );
  }
  if (!line.trimEnd().endsWith("promise")) {
    throw new Error("understatement: sign-off 'promise' must be the last word");
  }
}

checkSharp(LINE);
checkUnderstatement(LINE);
const stats = checkLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Re-read what landed on disk and verify it is byte-for-byte the line,
// first as text and then as raw bytes, so an encoding slip cannot hide.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("written entry.txt differs from the line");
}
const writtenBytes = readFileSync(outPath);
if (!writtenBytes.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error("written entry.txt differs from the line at byte level");
}
checkLine(written);
console.log(
  `wrote entry.txt: ${stats.chars} characters, ${stats.bytes} bytes`,
);
