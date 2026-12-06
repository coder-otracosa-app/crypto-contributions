// Version 1 of the public Quantum contribution format.
export const MAX_CONTRIBUTION_BYTES = 65536;
export const CONTRIBUTION_FILE = /^(\d{4}-\d{2}-\d{2})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
export const STATUS_LABELS = Object.freeze({
  ready_for_review: "En revisión interna",
  pr_open: "PR abierto",
  merged: "Integrada",
  closed: "PR cerrado",
});

const PROJECT = /^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9_.-]{0,99}$/i;
const FIELDS = [
  "schema", "title", "network", "upstream", "status", "updated",
  "summary", "verification", "pq_relevance", "patch_url", "upstream_pr",
];
const META = /^<!-- quantum-contribution\n([\s\S]{1,3072}?)\n-->\n/;
const encoder = new TextEncoder();

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
}

function requireText(value, label, max) {
  if (typeof value !== "string" || !value || value !== value.trim() || value.length > max ||
      /[\p{Cc}\u202a-\u202e\u2066-\u2069<>]/u.test(value)) {
    throw new Error(label + " must be one line of plain text, up to " + max + " characters");
  }
}

function githubLink(value, kind, identifier) {
  const pattern = new RegExp("^https://github\\.com/([^/]+/[^/]+)/" + kind + "/(" + identifier + ")$");
  const match = typeof value === "string" && pattern.exec(value);
  if (!match || match[0] !== value || !PROJECT.test(match[1])) throw new Error("Invalid GitHub " + kind + " URL");
  return match[1].toLowerCase();
}

export function matchFilename(filename) {
  const match = typeof filename === "string" && filename.length <= 120 && CONTRIBUTION_FILE.exec(filename);
  return match && match[0] === filename && validDate(match[1]) ? match : null;
}

export function parseContribution(raw, filename) {
  const name = matchFilename(filename);
  if (!name) {
    throw new Error("Expected a YYYY-MM-DD-slug.md filename with a valid date");
  }
  if (typeof raw !== "string" || encoder.encode(raw).length > MAX_CONTRIBUTION_BYTES) {
    throw new Error("Contribution exceeds 64 KiB");
  }
  const markdown = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const envelope = META.exec(markdown);
  if (!envelope) throw new Error("Missing quantum-contribution metadata");
  const meta = JSON.parse(envelope[1]);
  if (!meta || typeof meta !== "object" || Object.keys(meta).length !== FIELDS.length ||
      !FIELDS.every(field => Object.hasOwn(meta, field)) || meta.schema !== 1) {
    throw new Error("Expected the exact schema 1 metadata fields");
  }
  requireText(meta.title, "title", 120);
  requireText(meta.network, "network", 40);
  requireText(meta.summary, "summary", 420);
  requireText(meta.verification, "verification", 420);
  requireText(meta.pq_relevance, "pq_relevance", 420);
  requireText(meta.upstream, "upstream", 140);
  if (!PROJECT.test(meta.upstream)) {
    throw new Error("upstream must be a GitHub owner/repository");
  }
  if (typeof meta.status !== "string" || !Object.hasOwn(STATUS_LABELS, meta.status)) {
    throw new Error("Unknown status");
  }
  if (!validDate(meta.updated) || meta.updated < name[1]) {
    throw new Error("updated must be an ISO date on or after the filename date");
  }
  githubLink(meta.patch_url, "commit", "[0-9a-f]{40}");
  if (meta.status === "ready_for_review") {
    if (meta.upstream_pr !== null) throw new Error("A review-only branch must have upstream_pr null");
  } else if (githubLink(meta.upstream_pr, "pull", "[1-9][0-9]{0,9}") !== meta.upstream.toLowerCase()) {
    throw new Error("upstream_pr must point to the declared upstream");
  }
  const body = markdown.slice(envelope[0].length).trimStart();
  const endOfHeading = body.indexOf("\n");
  if (endOfHeading < 0 || body.slice(0, endOfHeading) !== "# " + meta.title ||
      !body.slice(endOfHeading).trim()) {
    throw new Error("The Markdown body needs a matching H1 and a description");
  }
  return { ...meta, filename, date: name[1] };
}
