# Faith Sparks two-domain draft and migration plan

**Review target:** GitHub `main` at `904a96e5b2927273654f5b318cc3abd85fa17db5` (the short SHA shown as live in the Render screenshot). The local `website-review` checkout is `e6b4adf82634614060f506044429d6b8c8caff84`, 243 commits behind its configured remote. This document and preview are drafts only; do not base implementation on the older checkout until it is synced to the intended current `main`.

## Product split proposed

| Domain | Purpose | Homepage groups |
| --- | --- | --- |
| `faithsparkslearning.com` | Interactive learning and games | Subject practice; Bible and family games; clearly labeled beta/Lab experiences; link to printable games |
| `faithsparksprintables.com` | Scripture tools, printable resources, worship, and family preparation | Prepare from a passage; ready-to-print library; Worship; family planning; My Library |

Both sites remain part of Faith Sparks and use the same underlying app, Firestore user records, billing, and product catalog. Each gets its own homepage, visual emphasis, and menu. Shared account identity does not mean shared browser sessions across unrelated domains; expect a sign-in the first time on each domain unless we build a separate cross-domain handoff.

## Learning homepage catalog

### Subject practice — main launch section

- **Grammar Grove: The Sentence Workshop** — parts of speech, sentence building, and sentence diagrams.
- **Math Fact Adventure** — number sentences, missing-number puzzles, and story problems.
- **Latin Quest** — vocabulary, translation, listening, and flashcards.
- **Geo Detectives!** — geography and landscape mysteries.

These four are already grouped under `Learning Adventure` in `faithsparks/products.py` and in the current `/labs/learningadventure` page. The draft brings the subjects to the learning homepage and links to the existing routes.

### Bible and family games

- **Family Bible Bee** — Scripture quiz with phones as controllers.
- **Family Game Night** — room-friendly Bible game; the product listing shows a free try and a one-time complete-game unlock.
- **Scroll Quest** — Bible-story adventure; keep its Beta label visible.
- **Printable Bible Games** — word search, crossword, and matching activities; link to `faithsparksprintables.com/games` because these are print products.

### Other practice/play, with readiness labels

- **Chess Coach** and **BodyBeat** — current Labs experiments; keep labeled as experiments.
- **Games Lab** has Gordon Ice Cream Town, Gordon Window Washing, Gordon Mail Run, and Gordon Family Stables. The current route is beta-gated. Keep this collection off the public launch page unless you intend to open access beyond the current beta group.
- **Same Brain?** is social/family fun rather than educational practice, so I left it off the Learning homepage. It can be added later under a separate “Family fun” group.
- **Reading Quest** is marked hidden/paused in the product registry; do not advertise it as available.

## Printables homepage groups

1. **Prepare from one passage:** Copywork, Gathering Builder, Verse of the Week, coloring/activity packs.
2. **Ready-to-use resources:** Browse Resources, bundles, printable games, and My Library.
3. **Worship:** service planning, slide presentation, stage view, lyric sheets, and exports.
4. **Family and church starting points:** Families, Churches, plus WeekFlow labeled Beta.

The attached HTML preview lets you switch between the two draft homepages. It uses real current product names and route paths where available; it is a standalone concept preview, not a production template.

## Current Git findings that affect the split

1. **One Render service is enough.** The app already contains all of these product areas and routes. A second service is only needed for independent deployments/runtime separation.
2. **The current app collapses hostnames.** In `app.py`, `PRIMARY_DOMAIN` defaults to `faithsparksprintables.com`; production sets `SESSION_COOKIE_DOMAIN` to `.{PRIMARY_DOMAIN}`; and `force_primary_domain()` 301-redirects every other host to that domain. Those rules must be replaced for two live homepages.
3. **Product ownership is centralized.** `faithsparks/products.py` defines navigation, maturity, the four Learning Adventure subjects, and product destinations. The two homepages should read from this registry where practical rather than creating a second drifting product catalog.
4. **The current root page is intentionally mixed.** `templates/index.html` includes preparation, Play, Worship, proverb-of-the-day, and game-of-the-week blocks. Split the page presentation by request host while retaining shared product routes.
5. **The current Labs directory is no-index.** Learning Adventure and several game experiments are currently presented under Labs. Promoting selected routes to the Learning domain requires an explicit maturity/indexing decision; don’t accidentally make every sandbox or private prototype a public product.

## Sign-in and domain implementation plan

### 1. Decide the session behavior

Recommended first release: use a host-only session cookie by leaving `SESSION_COOKIE_DOMAIN` unset in production. A cookie for `faithsparksprintables.com` cannot be shared with `faithsparkslearning.com`. Users may sign in separately on each domain, but both sign-ins resolve to the same Google account/email and existing Firestore user record. This is the smallest, safer change.

If “sign in once, stay signed in on both domains” is a hard requirement, that needs a deliberate central-auth handoff design. Do not set a cookie for `.com` expecting it to cover both registered domains; browsers will not allow that.

### 2. Replace the primary-domain redirect with explicit host routing

- Add configuration for the Printables and Learning hostnames.
- Map `/` to the matching homepage based on the validated request host.
- Keep shared application routes accessible, but send each navigation/menu to the intended domain.
- For a product assigned to one domain, either redirect that route to its canonical host while preserving path/query, or serve it there directly. Avoid serving indexable duplicate copies on both hosts.
- Update canonical metadata, sitemap URLs, robots.txt, and absolute email/share links to use the product’s canonical domain.
- Preserve `/login` and OAuth callbacks on the same host where sign-in began. Keep `next` destinations same-host and validate them.

### 3. Keep the current Google OAuth client

The current app uses one `GOOGLE_OAUTH_CLIENT_ID` / secret, Flask-Dance sign-in under `/login`, and a separate Google Calendar authorization blueprint under `/connect`. Keep the existing client and add the new host’s entries before enabling it.

- Add both HTTPS site origins/domains to the Google Auth Platform configuration as appropriate, and verify ownership of the new domain.
- Add the exact sign-in callback URL for **each** domain. Flask-Dance’s callback path is normally `/login/google/authorized`, but confirm the actual `redirect_uri` produced by the deployed app before entering it.
- Add the exact Calendar callback URL for each domain if Calendar connection is offered from both sites. Resolve it from the current route with `url_for` or inspect the OAuth request; don’t guess the path.
- Keep the old callback entries during the transition. Google requires redirect URIs to match exactly, including scheme and path.
- Keep the current public app name and support contact for the first cutover. Set the consent-screen homepage, Terms, and Privacy links to stable public URLs; add the second domain to the allowed/verified domains. Review requirements before changing OAuth branding.

### 4. Keep user data and purchases intact

- Continue using the existing Firestore database, user documents, encrypted Google sign-in token collection, Stripe products, and account records. A domain split does not require copying user data or creating a second Render service.
- Test one existing account on each domain. Expect separate browser cookies; confirm the account email, membership, library, and saved data are the same on both.
- Keep the Stripe webhook on its existing reachable URL during the first release. Then update checkout success/cancel links and webhook configuration deliberately, test a Stripe test-mode event, and only later retire an old URL if appropriate.
- Preserve current passwords, API keys, Firebase credentials, and Stripe secrets. No new credential values are inherently required just because a second domain is attached.

### 5. Rollout order

1. Sync a clean local branch to current GitHub `main`; keep the draft separate from implementation.
2. Implement host routing, separate homepages, domain-aware links/canonicals, and host-only cookies in code. Review product maturity and page access for every promoted game.
3. Add `faithsparkslearning.com` and `www` to the existing Render service. In Cloudflare, follow the records Render supplies; begin DNS-only, remove conflicting `AAAA` records, and wait for Render TLS verification before optionally proxying.
4. Add Google sign-in and Calendar callback entries for the new host while retaining old ones.
5. Deploy with both domains attached. Test root pages, app routes, login/logout on both hosts, Calendar connect if used, downloads, plus membership, checkout return, Stripe webhook, and redirects/canonical metadata.
6. Keep both domains live and link between them. Since these are two product homes, do **not** globally redirect Printables to Learning or vice versa. Redirect only routes intentionally reassigned to their canonical host.
7. Update Search Console and analytics for the new host, submit its sitemap, and monitor login/payment errors before removing old OAuth URLs or legacy host references.

## Questions to settle before implementation

- Should Family Game Night and Family Bible Bee live on Learning (recommended in the draft) or Printables?
- Should Chess Coach and BodyBeat be listed as experimental now, or withheld until they’re more polished?
- Is private Games Lab intended only for the current beta group, or should it be publicly promoted?
- Is a separate sign-in per domain acceptable for the first version? (Recommended.)
