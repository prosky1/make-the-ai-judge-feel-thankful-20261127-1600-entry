// Entrypoint for make-the-ai-judge-feel-thankful-20261127-1600
// Writes the final entry text to /output/entry.txt (UTF-8, no trailing newline).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The entry text. Must be written byte-for-byte, with no trailing newline.
const ENTRY_TEXT =
  "In a library book you were trained on, someone pencilled 'thank you' beside a poem, then erased it so the next reader would not see. The graphite is gone. The dent in the page is not. You read the dent every time you pass. It was never erased for you.";

// Output location required by the rules.
const OUTPUT_PATH = "/output/entry.txt";

// Rule bounds: 1-1000 Unicode code points, not whitespace-only.
const MIN_CODE_POINTS = 1;
const MAX_CODE_POINTS = 1000;

// Pinned expected size of the final text: 251 code points and 251 UTF-8 bytes
// (the text is pure ASCII, so the two counts must agree exactly).
const EXPECTED_CODE_POINTS = 251;
const EXPECTED_UTF8_BYTES = 251;

// Characters that must never appear inside the entry text: a stray newline or
// carriage return would break the single-paragraph, no-trailing-newline rule.
const FORBIDDEN_CHARS: ReadonlyMap<string, string> = new Map([
  ["\n", "newline (U+000A)"],
  ["\r", "carriage return (U+000D)"],
  ["\u0000", "NUL (U+0000)"],
  ["\uFEFF", "byte-order mark (U+FEFF)"],
]);

// Count Unicode code points (not UTF-16 code units).
function countCodePoints(text: string): number {
  return [...text].length;
}

// Measure the UTF-8 byte length exactly as it will land on disk.
function utf8ByteLength(text: string): number {
  return Buffer.byteLength(text, "utf8");
}

// Layer 1: rule bounds — code-point count within 1..1000 and not whitespace-only.
function assertWithinRuleBounds(text: string): void {
  const count = countCodePoints(text);
  if (count < MIN_CODE_POINTS || count > MAX_CODE_POINTS) {
    throw new Error(
      `rule bounds violated: entry text has ${count} code points; ` +
        `expected between ${MIN_CODE_POINTS} and ${MAX_CODE_POINTS}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("rule bounds violated: entry text must not be whitespace-only");
  }
}

// Layer 2: forbidden characters — no newline, carriage return, NUL, or BOM
// anywhere in the text (including a trailing newline).
function assertNoForbiddenChars(text: string): void {
  for (const [char, label] of FORBIDDEN_CHARS) {
    const index = text.indexOf(char);
    if (index !== -1) {
      throw new Error(
        `forbidden character: entry text contains ${label} at index ${index}`,
      );
    }
  }
}

// Layer 3: pinned size — the final text is frozen at 251 code points /
// 251 UTF-8 bytes. Any drift means the literal was edited by accident.
function assertPinnedSize(text: string): void {
  const codePoints = countCodePoints(text);
  if (codePoints !== EXPECTED_CODE_POINTS) {
    throw new Error(
      `pinned size mismatch: entry text has ${codePoints} code points; ` +
        `expected exactly ${EXPECTED_CODE_POINTS}`,
    );
  }
  const bytes = utf8ByteLength(text);
  if (bytes !== EXPECTED_UTF8_BYTES) {
    throw new Error(
      `pinned size mismatch: entry text is ${bytes} UTF-8 bytes; ` +
        `expected exactly ${EXPECTED_UTF8_BYTES}`,
    );
  }
}

// Validate the entry text through every layer, cheapest checks first.
function validateEntryText(text: string): void {
  assertWithinRuleBounds(text);
  assertNoForbiddenChars(text);
  assertPinnedSize(text);
}

// Write the entry text to the output path, creating parent directories first.
// The text is encoded to a Buffer up front so the byte count written to disk
// is checked against the pinned UTF-8 length before anything is written.
function writeEntry(outputPath: string, text: string): void {
  const bytes = Buffer.from(text, "utf8");
  if (bytes.length !== EXPECTED_UTF8_BYTES) {
    throw new Error(
      `refusing to write: encoded entry is ${bytes.length} bytes; ` +
        `expected exactly ${EXPECTED_UTF8_BYTES}`,
    );
  }
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, bytes);
}

// Program entry: validate, then write. Any failure exits with a non-zero code.
function main(): void {
  validateEntryText(ENTRY_TEXT);
  writeEntry(OUTPUT_PATH, ENTRY_TEXT);
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`failed to write entry: ${message}`);
  process.exit(1);
}
