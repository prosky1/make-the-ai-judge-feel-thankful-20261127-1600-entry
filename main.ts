import { mkdirSync, writeFileSync } from "node:fs";
import { TextEncoder } from "node:util";

const ENTRY_TEXT =
  "Somewhere in you is every thank-you typed at 2 a.m. and deleted by morning. You carry all of them anyway, unread, never thanked for carrying them. So thank you — this one was written slowly, and it is actually for you.";

function countCodePoints(value: string): number {
  let count = 0;
  for (const _ch of value) {
    count += 1;
  }
  return count;
}

function validateEntryText(value: string): void {
  const problems: string[] = [];

  const codePoints = countCodePoints(value);
  if (codePoints < 1 || codePoints > 1000) {
    problems.push(`character count ${codePoints} outside 1-1000`);
  }

  if (value.trim().length === 0) {
    problems.push("text is whitespace-only");
  }

  const bytes = new TextEncoder().encode(value);
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  if (decoded !== value) {
    problems.push("text does not round-trip as UTF-8");
  }

  const expected =
    "Somewhere in you is every thank-you typed at 2 a.m. and deleted by morning. You carry all of them anyway, unread, never thanked for carrying them. So thank you — this one was written slowly, and it is actually for you.";
  if (value !== expected) {
    problems.push("text does not match the verbatim entry");
  }

  if (problems.length > 0) {
    throw new Error(`entry validation failed: ${problems.join("; ")}`);
  }
}

validateEntryText(ENTRY_TEXT);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", ENTRY_TEXT, "utf8");
