import { execFileSync } from "node:child_process";
import { lstatSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename } from "node:path";

const excluded = new Set([".git", ".next", "node_modules", "out", "dist", "coverage", ".security-qa", ".local-postgres"]);
const findings = [];
const patterns = [
  ["private key", /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
  ["provider token", /\b(?:AKIA[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|xox[baprs]-[A-Za-z0-9-]{16,}|sk-(?:proj-)?[A-Za-z0-9_-]{24,}|npm_[A-Za-z0-9]{30,}|AIza[A-Za-z0-9_-]{35})\b/],
  ["literal database credential", /postgres(?:ql)?:\/\/[^\s:/]+:(?!replace-with-)[^\s@/]+@/i],
  ["literal secret assignment", /^\s*[+-]?\s*["']?(?:AUTH_SECRET|ADMIN_PASSWORD|POSTGRES_PASSWORD|TURNSTILE_SECRET_KEY|[A-Z_]+_API_KEY)["']?\s*[:=]\s*["'][^"'\r\n]{8,}["']/],
];

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = directory === "." ? entry.name : `${directory}/${entry.name}`;
    if (entry.isDirectory()) return excluded.has(entry.name) ? [] : walk(path);
    return entry.isFile() ? [path] : [];
  });
}

function scan(content, path) {
  if (content.includes("\0")) return;
  for (const [index, line] of content.split("\n").entries()) {
    for (const [label, pattern] of patterns) {
      if (pattern.test(line)) findings.push(`${path}:${index + 1} possible ${label}`);
    }
  }
}

function git(args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 64 * 1024 * 1024 });
}

let paths;
let tracked = new Set();
try {
  git(["rev-parse", "--show-toplevel"]);
  tracked = new Set(git(["ls-files", "-z", "--cached"]).split("\0").filter(Boolean));
  paths = [...new Set([...tracked, ...git(["ls-files", "-z", "--others", "--exclude-standard"]).split("\0").filter(Boolean)])];
  const history = git(["log", "--all", "--no-ext-diff", "--no-textconv", "--format=", "-p", "--"]);
  scan(history, "Git history");
} catch (error) {
  if (paths) throw error;
  console.log("Git history unavailable. Scanning workspace files.");
  paths = walk(".");
}

for (const path of paths) {
  const name = basename(path);
  const sensitiveFile = /^(?:\.env(?:\.|$)|id_rsa$|id_ed25519$)/.test(name) && name !== ".env.example"
    || /\.(?:pem|key|p12|pfx|dump|backup|sql\.gz)$/i.test(name);
  if (sensitiveFile) {
    if (tracked.has(path) || process.env.CI) findings.push(`${path}: sensitive file`);
    continue;
  }
  const info = lstatSync(path, { throwIfNoEntry: false });
  if (info?.isFile() && info.size <= 2 * 1024 * 1024) scan(readFileSync(path, "utf8"), path);
}

const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
for (const [name, entry] of Object.entries(lock.packages)) {
  if (name && (!entry.resolved?.startsWith("https://registry.npmjs.org/") || !/^sha512-/.test(entry.integrity || ""))) {
    findings.push(`${name}: unexpected registry or missing SHA-512 integrity`);
  }
}

if (statSync(".next/static", { throwIfNoEntry: false })?.isDirectory()) {
  const names = ["AUTH_SECRET", "ADMIN_PASSWORD", "DATABASE_URL", "TURNSTILE_SECRET_KEY", "POSTGRES_PASSWORD"];
  for (const path of walk(".next/static").filter((file) => /\.(?:js|map)$/.test(file))) {
    const content = readFileSync(path, "utf8");
    for (const name of names) {
      if (content.includes(name) || (process.env[name]?.length >= 8 && content.includes(process.env[name]))) {
        findings.push(`${path}: possible browser exposure of ${name}`);
      }
    }
  }
}

if (findings.length) {
  console.error(findings.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Secret-pattern and npm lockfile checks passed.");
}
