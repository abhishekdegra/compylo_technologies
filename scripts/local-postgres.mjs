import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ensureOnly = process.argv.includes("--ensure");
const bin = process.env.COMPYLO_PG_BIN || "C:/Program Files/PostgreSQL/18/bin";
const folder = resolve(".local-postgres");
const data = join(folder, "data");
const passwordFile = join(folder, "init-password");
const readyFile = join(folder, "ready");
const pgPort = "55433";
const urlPrefix = `postgresql://compylo_app:`;
const urlSuffix = `@127.0.0.1:${pgPort}/compylo?schema=public`;
const random = () => randomBytes(27).toString("hex");

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { windowsHide: true, timeout: 60_000, ...options });
  if (result.error || result.status !== 0) throw new Error(`${command} failed. Check the local PostgreSQL log and port ${pgPort}.`);
}

const pg = (name) => join(bin, name + ".exe");
const initialized = existsSync(join(data, "PG_VERSION"));
const configured = existsSync(".env");
const usesLocalCluster = configured && readFileSync(".env", "utf8").includes(urlSuffix);

if (ensureOnly) {
  if (!usesLocalCluster || !initialized || !existsSync(readyFile) || !existsSync(pg("pg_ctl"))) {
    process.exit(0);
  }
  if (spawnSync(pg("pg_ctl"), ["status", "-D", data], { windowsHide: true }).status !== 0) {
    run(pg("pg_ctl"), ["start", "-w", "-D", data, "-l", join(folder, "postgres.log"), "-o", `-h 127.0.0.1 -p ${pgPort}`], { stdio: "ignore" });
    console.log(`Compylo PostgreSQL started on 127.0.0.1:${pgPort}.`);
  }
  process.exit(0);
}

if (configured && !usesLocalCluster) {
  throw new Error("An existing .env points to another database. It was left as configured.");
}
if (configured && !initialized) throw new Error("Local database setup is incomplete. Check .local-postgres and .env.");
if (configured && !existsSync(readyFile)) throw new Error("Finish the existing database setup with db:push and db:seed.");
if (initialized && !configured && !existsSync(passwordFile)) {
  throw new Error("An unfinished cluster needs its bootstrap credentials.");
}

let bootstrapPassword;
if (!configured) {
  mkdirSync(folder, { recursive: true });
  if (!existsSync(passwordFile)) writeFileSync(passwordFile, random() + "\n", { flag: "wx", mode: 0o600 });
  bootstrapPassword = readFileSync(passwordFile, "utf8").trim();
  if (!initialized) {
    run(pg("initdb"), ["-D", data, "-U", "compylo_bootstrap", "--auth=scram-sha-256", "--pwfile=" + passwordFile, "-E", "UTF8", "--no-locale"]);
  }
}

if (spawnSync(pg("pg_ctl"), ["status", "-D", data], { windowsHide: true }).status !== 0) {
  run(pg("pg_ctl"), ["start", "-w", "-D", data, "-l", join(folder, "postgres.log"), "-o", `-h 127.0.0.1 -p ${pgPort}`], { stdio: "ignore" });
}

if (!configured) {
  const appPassword = random();
  const values = {
    DATABASE_URL: urlPrefix + appPassword + urlSuffix,
    AUTH_SECRET: random(),
    ADMIN_USERNAME: "admin",
    ADMIN_EMAIL: "admin@compylotechnologies.in",
    ADMIN_PASSWORD: randomBytes(16).toString("base64url"),
  };
  run(pg("psql"), ["-X", "-h", "127.0.0.1", "-p", pgPort, "-U", "compylo_bootstrap", "-d", "postgres", "-v", "ON_ERROR_STOP=1"], {
    input: `CREATE ROLE compylo_app LOGIN PASSWORD '${appPassword}';\nCREATE DATABASE compylo OWNER compylo_app;\n`,
    env: { ...process.env, PGPASSWORD: bootstrapPassword },
  });
  writeFileSync(".env", Object.entries(values).map(([name, value]) => `${name}="${value}"`).join("\n") + "\n", { flag: "wx", mode: 0o600 });
  const env = { ...process.env, ...values, NODE_ENV: "development" };
  run(process.execPath, ["node_modules/prisma/build/index.js", "db", "push", "--skip-generate"], { env });
  run(process.execPath, ["node_modules/prisma/build/index.js", "db", "seed"], { env });
  writeFileSync(readyFile, "ready\n", { flag: "wx" });
  unlinkSync(passwordFile);
  console.log("Local admin created. The generated password is in the ignored .env file.");
}

console.log(`Compylo PostgreSQL is running at 127.0.0.1:${pgPort}.`);
