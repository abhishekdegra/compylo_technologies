# Compylo Technologies website

A production-oriented Next.js website and PostgreSQL-backed content management workspace for Compylo Technologies.

## Included

- Premium responsive marketing site with custom motion and accessibility support
- Services, work, about, team, careers, contact and appointment experiences
- PostgreSQL/Prisma content models and safe fallbacks for public pages
- Secure administrator login with bcrypt password hashing, signed and server-revocable HTTP-only sessions, origin validation and persistent escalating login locks
- Admin editing for services, projects, team members, jobs, page hero copy and company settings
- Lead inbox for contact forms, appointment requests and job applications
- Structured SEO metadata, sitemap, robots policy and organisation schema

## Local setup

1. Copy `.env.example` to `.env`. Set a random `AUTH_SECRET` (at least 32 characters) and the local `ADMIN_PASSWORD`.
2. For Docker, set a random `POSTGRES_PASSWORD` and put its URL-encoded value in `DATABASE_URL`. Run `docker compose up -d postgres`. The published port is loopback-only. Alternatively, point `DATABASE_URL` at your existing PostgreSQL database.
3. Install locked dependencies with `npm ci`. The repository disables installation lifecycle scripts. Run the explicit Prisma generation command via `npm run build` or `npm run db:push`.
4. Run `npm run db:push` and `npm run db:seed`.
5. Start the website with `npm run dev` and open `http://localhost:3000`.

The initial administrator username defaults to `admin`. The seed requires an explicit password and enforces a minimum of 16 characters outside local development. Re-seeding updates the seeded administrator's password hash.

On this Windows workspace, `npm run db:local:up` starts the dedicated PostgreSQL cluster on `127.0.0.1:55433`. First-time setup generates an ignored `.env` and seeds the admin. Open `/admin/login` and use the username and password in that file. Run the command again after restarting Windows. Set `COMPYLO_PG_BIN` if your PostgreSQL binaries are installed elsewhere.

## Production notes

- Configure `APP_ORIGIN` and `NEXT_PUBLIC_SITE_URL` with the canonical HTTPS origin. Redirect alternate hostnames to it. Keep credentials in the platform's secret store. Only the site URL and the Turnstile site key are public.
- Put PostgreSQL on a private network or restrict its firewall to application and migration hosts. Give runtime and migration processes separate roles and restrict the runtime role to the application's data. Configure TLS with `sslmode=require&sslaccept=strict` for remote PostgreSQL and enable encrypted backups.
- Put the site behind a CDN or WAF to absorb volumetric traffic before it reaches Next.js; application code cannot stop a bandwidth-saturating DDoS. Configure distributed limits for login and form submissions, a request body cap slightly above 5 MiB for applications, tighter caps for JSON routes, and request timeouts. Protect the origin against direct traffic. Set `TRUSTED_CLIENT_IP_HEADER` only to a single-IP header your ingress overwrites (for example, `cf-connecting-ip` behind a locked-down Cloudflare origin). Never trust a browser-supplied forwarding header. Without this setting, limits deliberately use a shared bucket.
- Failed admin logins are stored as HMAC-pseudonymised IP buckets in PostgreSQL. Five failures within 30 minutes cause a 30-minute lock; five more after that lock cause a 24-hour lock. A successful login clears that IP bucket. Signed sessions are also checked against PostgreSQL on every protected operation, so logout, disabled users, deleted users and password reseeding revoke access server-side.
- Login penalties are distributed through PostgreSQL. The additional fast API/form counters are deliberately in-process defense-in-depth, so enforce the equivalent distributed limits at the WAF when running more than one application instance.
- To enable Cloudflare Turnstile, set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` at build time and `TURNSTILE_SECRET_KEY` at runtime. Authorize the site's canonical hostname in Turnstile. The server verifies the hostname and action before storing submissions.
- Résumés are size-limited PDFs stored privately in PostgreSQL. File signatures identify the format. Run malware scanning before any future workflow exposes those files to staff.
- Enable GitHub secret scanning and push protection on the actual repository. The included workflow checks common secret patterns in workspace files and reachable history, lockfile integrity, known npm advisories, and browser bundles. Rotate any credential found in prior commits. Review dependency changes before merging.

Run `npm run security:scan` locally before pushing. After building, the same command inspects browser JavaScript for private configuration. The `security:smoke` script starts a loopback production server and checks headers, sign-in, admin writes and public forms against a seeded disposable database. It requires `DATABASE_URL` to point at a loopback test database on a non-default port with username `compylo_security_test`, plus the fixture's `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `AUTH_SECRET`.
