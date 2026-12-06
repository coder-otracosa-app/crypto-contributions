import { readdir, readFile, stat } from "node:fs/promises";
import { MAX_CONTRIBUTION_BYTES, parseContribution } from "./contribution-format.mjs";

const directory = new URL("../contributions/", import.meta.url);
const files = (await readdir(directory, { withFileTypes: true }))
  .filter(entry => /\.md$/i.test(entry.name))
  .sort((a, b) => a.name < b.name ? -1 : Number(a.name > b.name));
const recorded = new Map();
const decoder = new TextDecoder("utf-8", { fatal: true });
let failures = 0;

for (const file of files) {
  try {
    const url = new URL(encodeURIComponent(file.name), directory);
    if (!file.isFile() || (await stat(url)).size > MAX_CONTRIBUTION_BYTES) {
      throw new Error("Expected a regular Markdown file of at most 64 KiB");
    }
    const entry = parseContribution(decoder.decode(await readFile(url)), file.name);
    const key = (entry.upstream_pr ?? entry.patch_url).toLowerCase();
    if (recorded.has(key)) throw new Error("Also recorded in " + recorded.get(key));
    recorded.set(key, file.name);
  } catch (error) {
    console.error(file.name + ": " + error.message);
    failures++;
  }
}
if (failures) process.exitCode = 1;
else console.log("Verified " + files.length + " contribution files (schema 1).");
