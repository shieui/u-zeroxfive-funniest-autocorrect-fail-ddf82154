// Funniest Autocorrect Fail — u-zeroxfive-funniest-autocorrect-fail-ddf82154
// Pure Node.js standard library only. Deterministic: writes the same line
// to /output/entry.txt on every run.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "Mom, I'm so excited for Christmas dinner \u2014 I'll be at the funeral at 6, should I bring the wine or dessert?";

const OUT = "/output/entry.txt";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Validate before writing: 1-199 characters, single line, not only
// whitespace, and no control characters (tabs, newlines, carriage
// returns, DEL, or any other code point below U+0020) — checked
// character by character so nothing slips past a substring test.
function validate(line: string): void {
  if (line.length < 1 || line.length > 199) {
    fail(`line is ${line.length} characters, must be 1-199`);
  }
  for (const ch of line) {
    const code = ch.codePointAt(0)!;
    if (code < 0x20 || code === 0x7f) {
      fail(`line contains a forbidden control character U+${code.toString(16).padStart(4, "0").toUpperCase()}`);
    }
  }
  if (line.trim().length === 0) {
    fail("line must not be only whitespace");
  }
}

validate(LINE);

mkdirSync("/output", { recursive: true });
writeFileSync(OUT, LINE, "utf8");

// Read back and verify byte-identical to what was written: compare the
// raw bytes, not just the decoded string, so a different encoding of the
// same text cannot pass.
const back = readFileSync(OUT);
if (!back.equals(Buffer.from(LINE, "utf8"))) {
  fail("read-back verification failed: /output/entry.txt differs from the line");
}

console.log(`wrote ${LINE.length} characters to ${OUT}`);
