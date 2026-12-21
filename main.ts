// Longest palindromic substring length, one answer per input line.
// Reads the single case file in /input and writes /output/<id>.out.
// Manacher's algorithm: linear time even for lines of several
// thousand characters, and for the all-same-character worst case
// that makes expand-around-centre quadratic.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

function longestPalindrome(chars: string[]): number {
  const n = chars.length;
  if (n === 0) return 0;
  let best = 1;

  // Odd-length palindromes: d1[i] = radius count centred at i.
  const d1 = new Int32Array(n);
  let l = 0;
  let r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 1 : Math.min(d1[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && chars[i - k] === chars[i + k]) k++;
    d1[i] = k;
    if (2 * k - 1 > best) best = 2 * k - 1;
    k--;
    if (i + k > r) {
      l = i - k;
      r = i + k;
    }
  }

  // Even-length palindromes: d2[i] = radius count centred before i.
  const d2 = new Int32Array(n);
  l = 0;
  r = -1;
  for (let i = 0; i < n; i++) {
    let k = i > r ? 0 : Math.min(d2[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && chars[i - k - 1] === chars[i + k]) k++;
    d2[i] = k;
    if (2 * k > best) best = 2 * k;
    k--;
    if (i + k > r) {
      l = i - k - 1;
      r = i + k;
    }
  }

  return best;
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const files = readdirSync(inputDir).filter((f) => f.endsWith(".in")).sort();
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });

for (const file of files) {
  const text = readFileSync(join(inputDir, file), "utf8");
  // A trailing newline ends the last line; it is not an extra empty
  // line. Interior empty lines are real cases and answer 0.
  const body = text.endsWith("\n") ? text.slice(0, -1) : text;
  const lines = body === "" && text === "" ? [] : body.split("\n");
  const answers = lines.map((line) => {
    const clean = line.endsWith("\r") ? line.slice(0, -1) : line;
    // Count Unicode code points, so an astral character is one
    // character, matching how the line reads.
    return String(longestPalindrome(Array.from(clean)));
  });
  const outName = file.slice(0, -".in".length) + ".out";
  writeFileSync(join(outputDir, outName), answers.join("\n") + (answers.length ? "\n" : ""));
}
