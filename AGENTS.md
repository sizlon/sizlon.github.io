# AGENTS.md

Guidance for anyone (human or agent) working on this repo. Aliased as `CLAUDE.md`.

## What this is

The Sizlon company site: a **static** Astro site, **Korean-first** (Korean at the
root, an English surface for Upwork clients at `/en/`), deployed to GitHub Pages at
[sizlon.io](https://sizlon.io). No SSR, no database — output is plain HTML/CSS
with a little inline JS. See `README.md` for the file-tree overview.

**Home since v5 (2026-09-14, plan `~/Projects/docs/plans/sizlon-site-restructure-plan-v5-draft.md`):**
a software company — two systems it built and runs (요구사항 대조 엔진 · 데이터 파이프라인) plus one
thing it does (한국어 검색 품질 진단 — there is no Sizlon-run search system; Miriboa search is SQLite
FTS5), each with measured numbers and the services on it (`content.ko.home.systems`).
Service pages, URLs and prices are unchanged from v4. **2026-09-29 owner decision:** search diagnostics leads the home page
(h1 first line, title, first full-width card, first nav item); the engine card moves last.

**2026-12-07 owner decision (positioning shift):** the frame is now *keeping aging production systems
alive* — PHP maintenance first — labelled 'PHP 유지보수' (takeover & fixes, upgrades, version-locked security,
monthly care, and step-by-step modernization (jQuery screen cleanup, gradual restructuring); since the same day's 4th pass the price table is six packages — diagnosis 22만 (includes takeover doc, credited), upgrade for light sites 44만/88만, upgrade for custom code 80만~, screen-code cleanup 150만~, restructuring quoted, monthly care 월 30만/60만 (fixes go here or are quoted per job); the version-locked security tiers lost their prices when the Kmong listings were removed (quoted after diagnosis); first full-width card, first nav
item, first footer service), then automation/data-collection recovery (`/services/data/`; renamed 연동·자동화 복구 on 2026-12-13, see below), then Korean search
(`/services/search/`). The home page adds a "이런 상황이라면" list (`home.situations`) and its hero CTA is a
free diagnosis on the contact form with topic `other`. The engine card left the home page and the
engine hub left the header (still in the footer "만든 것들" and the rtm/miriboa crumbs). `/en/` carries the
same message as the Upwork profile. RTM/Miriboa pages are unchanged but no longer promoted. OG image is
`og-v12.png` (footer line 'PHP 유지보수 · …'; `og-v11.png` had '구버전 PHP 업그레이드·보안') (hero "만든 사람은 떠났어도, 시스템은 계속 돌아가야 합니다.", rendered headless at 1200×630
from an HTML mock with Noto Sans CJK KR); `og-v10.png` kept for rollback.

**2026-12-10 owner decision (monthly subscription + AI search):** monthly care is shown up front — a
"월 관리 플랜" block (`services.<php|data>.plan`, rendered right under the hero by `Service.astro`, anchor
`#plan`) and a plan line on the home PHP/automation cards (`home.systems[].plan`; this lifts the 10-07
"no prices on home" rule for those lines only). New page `/services/ai-search/` (`services.aisearch`) —
AI search over internal documents (RAG), the extension of Korean search; it may say "AI" (the ban is
on the `/services/search` body only). The shared chrome labels it 'AI 검색' (nav: 'AI 검색(RAG)') — same-day
follow-up owner decision: header/footer labels are exempt from the search-page ban (a first pass used
'사내 문서 검색' to keep "AI" off that page entirely). Header is now six links. (Merged into `/services/search/#rag` on 2026-12-18 — see below.) Unknown prices/terms are `{{TODO: …}}` placeholders;
`scripts/check-dist-todo.mjs` (part of `npm run build`) warns locally and **fails the build in GitHub
Actions**, so `main` cannot deploy with one left. /about and /en/ state the working method: AI tools,
every change checked with tests and metrics, approved by the founder.
Same-day follow-up: the AI-search guarantee uses one metric, **적중률@10** (defined on the page; same metric
as the search-diagnostics contract rule in `kodict/docs/search-quality-framework.md` §5.1), with a
contract-ready 측정 조건/청구 조건 (+10%p on 100 failing questions, control drop ≤1 of 30 — fewer than 100 collected means freeze what there is, under 50 means no guarantee; no re-measurement index from the customer means no guarantee) — that
FAQ answer is copied into contracts verbatim, so change both together. The tokenizer experiment is
introduced as a *method-validation* experiment, never as a RAG case, and its P@10 is labelled as a
different metric. No unmeasured "대부분/usually" claims. Service pages carry `methodNote` under 진행
(php, data, search — never rtm/miriboa, which have no human review; search used a version without "AI" until the 2026-12-18 lift). Korean
particles attach to Latin/digits with no space ("RAG를", "P@10이", "7.0~7.3용"); amounts are written "N만 원".

**2026-12-10 owner decision (home on two axes):** the home page reads as the whole company, not a PHP shop.
Hero lede names all four (PHP first, so the core subscription stays visible); a three-item proof row
(`home.proofs`: since 2004 · 7,000 outlets/200K a day at 전 코리아뉴스와이어 · P@10 experiment) sits under
the hero; the main CTA is a neutral free diagnosis to `/contact/#form` (the form's service select is
`required`); the checklist is five items, one each for PHP, data jobs, departed developer, site search, AI/RAG;
services are grouped by `home.groups` — 유지보수 (php, pipeline) and 검색·AI (search), each with
one price line taken from the service pages (this lifts the 10-07 no-prices rule for those lines). Card ids
(`#php`, `#pipeline`, `#search`, `#aisearch`) stay for old links. `/en/` mirrors it with `doGroups`
(Keep it running / Search & AI search). The org JSON-LD description (Base.astro) was rewritten to the same
scope — it had still carried the September audit framing. The guarantee FAQ names the
measurer: Sizlon measures and hands over the question set, the measurement tool as an executable plus
settings (not source), and the per-question results.

**2026-12-13 owner decision (second axis = 연동·자동화 복구):** the second service axis is named
**'연동·자동화 복구'** — API 연동 복구 (shops such as 카페24·스마트스토어·쿠팡·아임웹·고도몰, ERPs such as
이카운트, Google Sheets, 카카오 알림톡) plus 데이터 수집 복구 (the existing crawling content). **Do not revert
to the old name '자동화·데이터 수집 복구'** (nor '자동화·수집 복구'/'수집·자동화 복구'). URL `/services/data/`,
contact key `datafeed` and home card id `#pipeline` are unchanged. Copy is symptom-led ("주문이 시트·ERP에 안
들어와요") and says it covers whatever it was built with (Apps Script, Python, PHP cron, Node, n8n/Make); steps are
진단 → 복구 → 재발 방지 → 인수인계 문서 → 선택 월 관리; out of scope: new integrations (quoted separately) and
platform-side outages. No outcome guarantees in this copy. `/en/` calls it "Broken integration & automation repair".
**The diagnosis product is shared:** the PHP 진단 (22만 원, 2~3일, takeover doc included, credited if the main work
follows within 30 days) is also the entry product here — no separate product. Its price/days/credit live only in
the `diag` constant in `content.ts`, read by both the PHP price table row and the `/services/data/` 진단 step.
**Monthly-plan unit:** 연동·수집 작업 기본 5개, 표준 15개 — one flow counts as one (e.g. 주문 → 구글 시트,
재고 → 알림톡, one crawled site). Amounts (월 30만/60만) unchanged.

**2026-12-13 owner decision (RTM pre-review and Miriboa are not lead services):** '요구사항 반영 사전 검토'
(`/services/rtm/`) and '입찰 서류 검증' (`/services/miriboa/`) left the footer service column (`footer: false` on
their `servicePages` entries; Footer.astro filters them). **Do not put them back in the footer, header nav or home
page.** The pages themselves stay — same URLs, no redirects, contact topics `rtm`/`pilot` unchanged. On `/about/`
Miriboa is described as a system Sizlon built and ran (portfolio) — never as a bid-document-check service for sale
(shut down 2026-12, see the 2026-12-19 note below).
Same-day follow-up: the contact form's service select no longer offers 감리 대비 (`rtm`) or 입찰 서류 검증 (`pilot`)
— they are dropped from `contact.serviceOrder` only; the `topics` keys stay because the backend test
(`tests/test_contact_topics.py`) reads that table, and `?service=rtm|pilot` simply preselects nothing. The `/engine/`
RTM card is worded as another use of the engine, not a service for sale. `/services/search/` "이 다음에" points to
`/services/php/` instead of `/services/rtm/`. Footer "만든 것들" column order: PHP 국내 현황 리포트
(`/reports/php-kr-2026-12/`) → 요구사항 대조 엔진 → 공개 작업 → 블로그 (미리보아 removed 2026-12-19); the
'연동·자동화 복구' (`/#pipeline`) item was removed there because the service column already lists it — don't re-add it.

**2026-12-19 owner decision (Miriboa shut down):** Miriboa was shut down in 2026-12; miriboa.sizlon.io now only shows a
410 shutdown notice. Public-procurement transparency metrics are published on a separate site, jodal.sizlon.io. Footer and
simple links to miriboa.sizlon.io were removed (ko/en footer, /engine/, /services/search/, /en/, 404); past-tense
descriptions of the system stay. Still pointing there, pending a decision: the redirect stubs (and their Cloudflare rules /
`scripts/smoke-live.sh`), the `/services/miriboa/` gateway page, and the JSON-LD `subOrganization.url` in Base.astro.

**2026-12-17 owner decision (일하는 방식 page):** `/how-we-work/` (`HowWeWork.astro`, `content.ko.howWeWork`, title
'일하는 방식') answers the worries about a founder who builds with AI tools — through mechanisms, not promises. Sections: 누가 하나
(대표가 처음부터 끝까지 직접 수행; career numbers from `proof` only) · 소유권 (code in the customer's repo or moved there at
delivery; servers/domains/API keys in customer-named accounts; Sizlon works on delegated access and explains how to revoke it
at the end) · 인수인계 (every job: run/deploy, structure, where to look when it stops, accounts holding keys without key values,
change log) · 진행 (staging copy before production, changes shared with test results, weekly written report on jobs over a week,
monthly report on care plans) · AI 사용 원칙 · 무상 수정 30일 (defects within delivered scope, 30 days after delivery; excludes new
features, customer-side environment changes, third-party outages) · 계약·정산 (법인 주식회사 시즐론, 세금계산서, `diag` first
then staged quotes). Shared constants in `content.ts` keep it in step with the service pages: `methodLine`, `firstResponse`
(the monthly-plan first-response sentence — quote it, never write new response times), `diag`, `warrantyLine`,
`howWeWorkLink`. The lead services (php, data, search) render `methodLink` ('일하는 방식 →') next to
`methodNote` and `warrantyLine` under it; rtm and miriboa get neither. Linked from the footer 회사 column and `/about/`;
**not** from the header (stays six links). `/en/` carries a short block (`page.termsH/terms`: ownership, handover, AI policy,
30-day fix warranty) — no separate English page. **Never write on this page or elsewhere:** '1인', '팀'/'저희 개발팀' for
Sizlon, 백업 개발자, 배상책임보험, 공제조합, 하자보수 증권 (none exist yet), or unverified security promises such as "AI에 코드가
절대 안 나간다". The AI section says 'AI 도구' only — **no model or tool names** (the 12-10 decision stands; a draft naming
Claude Code was turned down on 12-17) — states the no-training setting, and says that on search and AI-search work customer
documents and logs are not put into external AI tools (this keeps the "not taken out" promises on those two pages true). The
ownership section names its exceptions (recurring collection run on Sizlon's side: servers/proxies at cost, migration quoted;
the search measurement tool is handed over as an executable plus settings).

**2026-12-18 owner decision (one search service):** '사이트 검색 개선' and 'AI 검색(RAG)' are one service,
**'검색 개선'** (`services.search`, `/services/search/`), with two branches shown as cards under the hero —
사이트·쇼핑몰 검색 `#site` (250만 · 2주, 100만 + 150만) and 사내 문서 AI 검색(RAG) `#rag` (300만 · 3주, 100만 + 200만).
Process, guarantee, deliverables, scope, FAQ and 'RAG를 만드는 개발사와 일할 때' appear once; only duration, the
unbilled stage amount and the re-measurement environment are written per branch. Both free scans stay (`#scan`,
`#scan-rag`). There is one guarantee FAQ now — it is copied into contracts verbatim and must match kodict
`search-quality-framework.md` §5.1. `/services/ai-search/` is a `RedirectStub` to `/services/search/#rag` (sitemap-excluded,
no noindex). Header services are four (PHP 유지보수 · 연동·자동화 복구 · 검색 개선 · AI 자동화), six links with 블로그·회사.
The contact form has one search option ('검색 개선(사이트 검색·사내 문서 AI 검색)', topic `search`); old
`?service=aisearch` links select it through `contact.serviceParamAliases`. The home page has one 검색 개선 card;
the old `#aisearch` anchor is kept inside it (`alias`).

**What it sells (v4 reframe 2026-09-11, plan at
`~/Projects/docs/plans/sizlon-site-restructure-plan-v4.md`; v3 of 2026-09-05 underneath):**
the frame is *pre-check for the party being audited* — find what the auditor or
evaluator will flag, before they do, and publish how it is measured. Two
"before the review" services lead: audit-traceability pre-review (`/services/rtm`,
done by the founder) and bid-document verification (**Miriboa**, self-serve —
a thin gateway page at `/services/miriboa/` (`BidCheck.astro`, `content.ko.bidcheck`)
that explains and links out to miriboa.sizlon.io in a new tab; never a restated
price, credit rule or SLA). Two more sit under "그 밖에 하는 일": monthly data feeds
(`/services/data`) and Korean search-quality diagnostics (`/services/search`,
still a full page but no longer in the header). The crawler is a one-line tool
mention on the data-feed page. The old product pages (`/bid-verification`,
`/web-crawling`, `/how-it-works`, `/security`, `/editions`) are redirect stubs.
Settlement pre-check (jeongsan) is deliberately absent until a pilot customer
exists (plan v4 §7).

## Dev / build / verify

```
npm run build    # static build to ./dist/ (81 routes incl. redirect stubs) + internal-link check
npm run preview  # serve the built ./dist/ locally
```

**Dev server: don't start one here.** The dev harness (sizlon-dev-harness) runs
`astro dev` as a resident container (`site-dev-www`, port 4322) — open
https://sizlon.localhost (alias: www.localhost) and edits hot-reload on save.
Logs: `docker compose logs -f site-dev-www` (harness dir). After changing
dependencies (package-lock), `docker compose restart site-dev-www`. Running
`npm run dev` on the host is unnecessary and will port-bump.

**Verify changes with `npm run build`** and inspect the emitted files under
`dist/`. The build is the source of truth for what ships — grep the output.
`scripts/smoke-live.sh [base]` checks the live site: new pages 200, every old
URL 301 with the expected `Location` (those 301s come from Cloudflare, see
"URLs and redirects").

## Content — the core convention

**All copy lives in `src/i18n/content.ts`.** Markup stays language-free.

- **Page bodies are Korean-only and read `content.ko.*` directly** (Home,
  Service, Work, About, Contact, Legal). Do not add English translations of
  Korean pages. The English surface is for Upwork clients: `/en/` (`En.astro`,
  reading `content.en.page`), plus dedicated English pages for the lead Upwork
  services, `/en/php-upgrade/` and `/en/automation-repair/` (`EnService.astro`,
  reading `content.en.services`; 2026-12-18 owner decision). A new English page
  needs the owner's approval first. English **notes** (`/en/notes/<slug>/`, see
  below) are the one thing translated, because the numbers are the same in both
  markets.
- **Chrome (Nav/Footer/Base) reads `t(lang)`** and needs the same key shape in
  both locales: `common`, `nav`, `footer`, `legalNav`, `notFound`. Add a chrome
  key to both or the typed `as const` object fails the build. Page keys exist in
  `ko` only.
- **Numbers and claims come from `content.ko.proof` and nowhere else** (plan v3
  §2). Career line (Mediabee: 7,000 sources · 200K articles/day), current work
  (KONEPS bid-opening data: 73,373 negotiated-contract bids over six months),
  engine benchmark (recall 87.4% · precision 96.5%). Never invent crawler
  volumes, customer counts, or savings — there are none to cite.
  One labeled exception (owner decision 2026-09-15): `proof.rtmEffort`, the
  **estimate** of doing the RTM pre-review by hand (days · labor cost per
  requirement-count band) on `/services/rtm/` — shown as "추정" with its basis
  (measured requirement counts + assumed minutes per item + KOSA SW engineer
  daily wage). Keep the word 추정 and the basis line wherever it appears.
  (2026-10-07, owner decision: the estimate block was removed from `/services/rtm/`;
  the `proof.rtmEffort` / `services.rtm.effort*` data stays but nothing renders it now.)
- **Forbidden words**: on `/services/search` — "LLM", "결정론적" (buyers'
  language only) — **in that page's own copy**. "AI" was on this list until 2026-12-18, when the
  owner lifted it (the page now carries the RAG branch itself and uses the full `methodLine`). Site-wide —
  "크롤러 플랫폼", "에디션", "셀프호스팅/매니지드", "외주 없이" (the last one was
  removed 2026-08-06 because it reads as a ban on partners; say "대표가 직접 수행").
  Scope of the "크롤러 플랫폼" ban (clarified 2026-09-06): *selling it as a product*
  on any sales page. Since 2026-09-11 the data-feed page carries one block, "이 피드를
  돌리는 시스템" (`services.data.system`), that states recovery, sinks and the
  install-later path (the paragraph naming the in-house system "사내 이름 Crawler
  Platform", the rehearsal/test-count line and the bid-opening tech paragraph were
  removed 2026-10-07, owner decision) — still no editions, price
  bands or product page. Since 2026-12-18 (owner decision D1) the name is out of the legal
  trademark line, and the legal pages say customer-system work belongs to the customer on full
  payment while only Sizlon's own tools (the engine, the search measurement executable) are licensed —
  the owner intends to productize Crawler Platform once data-feed engagements
  have repeated and stabilized; when that happens, revive `/products/crawler-platform/`
  (drop its stub and the `SITEMAP_EXCLUDE` entry) rather than minting a new URL.
- **When you change a page's copy, bump its date in `src/config/lastmod.ts`** in
  the same commit — that map feeds the sitemap `<lastmod>`. Hand-written on
  purpose: stamping the build time on every page at every deploy makes Google
  ignore lastmod entirely. Markup/design-only changes do not bump it. Legal pages
  must match the visible `content.ko.legal.updated`.
- **`<title>` stays short and dash-free** — Base.astro appends "— 시즐론", and a
  mobile SERP shows ~30 Korean characters, so a title that is itself "A — B"
  loses the brand. Titles and `h1`s are separate strings; a long h1 is fine.
- **Never restate Miriboa prices, credit rules, or SLA here** — the 2026-07-29
  audit found this site advertising a paid tier that had become free because the
  copy was duplicated and drifted. Link to miriboa.sizlon.io instead.
- **RTM page `brief` flag is off since 2026-09-11** (vocabulary confirmed from the
  MOIS audit-preparation guide); the flag still exists in content.ts.
- **`/services/rtm/` has its own body since 2026-09-17: `src/sections/RtmPage.astro` + `content.ko.rtmPage`**
  (question order: what → sample findings → auditor's three layers ↔ legal basis → fit checklist → inputs → outputs →
  not done → price/refund → data handling → FAQ). It still reads `title`·`description`·`crumb`·`offer`·`priceTable`·`effort*`·`notes`·`toolLine`
  from `services.rtm`; the other rtm keys (scope, who, how, deliverables, faq, valueLine) are no longer rendered.
  Scope must match `~/Projects/docs/plans/rtm-intake/deliverable-coverage.md` (✅ rows). `public/samples/rtm-format-sample.xlsx`
  comes from the engine's `tools/rtm_public_sample.py` — regenerate, don't hand-edit.

## Structure & where things go

- `src/config/site.ts` — nav, `servicePages` (service → contact topic key),
  phone/email (the 20분 통화 예약 calendar link and `bookingHref()` were removed
  site-wide 2026-10-07, owner decision — contact is phone, the form and the header button),
  `upworkUrl` (empty → hidden on `/en/`), contact endpoint + Turnstile key.
- `src/pages/**` — thin route files (Korean at root, `en/index.astro`, and the
  redirect stubs). `src/sections/**` — page bodies. `src/components/**` — Nav,
  Footer, RedirectStub. `src/layouts/Base.astro` — html shell, `<head>`, JSON-LD.
- **JSON-LD is one `@graph` per page** (Base.astro): the company node
  (`ProfessionalService`, `@id` = `ORG_ID` in site.ts) on every page, a
  `BreadcrumbList` on every non-home page, plus whatever a page passes through
  the `schema` prop — `/founder` passes `Person` + `ProfilePage` (`FOUNDER_ID`),
  the service pages pass `Service` + `Offer` whose numbers come from
  `content.ko.services.*.offer` (keep them equal to the displayed `price` line).
  A service with no `offer` key emits `Service` only — the data-feed page since
  2026-10-07, when its prices left the page.
- **OG image is `public/og-v15.png` since 2026-12-18 (source mock: `scripts/og/og-v15.html`, render command in its first line — Chrome headless 1200×630, Noto Sans CJK KR; footer line 'PHP·자동화 유지보수 · 검색 개선', the only change from `og-v14.png` ('사이트 검색 · AI 검색'), which with `og-v13.png` ('한국어 검색', 2026-12-10) is kept for rollback; `og-v12.png` 2026-12-07, v11 lived one hour; was `og-v10.png`)** (path in `OG_IMAGE_PATH`, `src/config/site.ts`; blog posts also put it in their
  JSON-LD `image` and pass their title as `og:image:alt`, plus `og:type=article` with published/modified times
  from frontmatter `date` and `lastmod.ts`, 2026-10-07) (1200×630, Korean hero line "검색 시스템을 고칩니다. …", 2026-10-07; rendered with
  `google-chrome --headless --window-size=1200,630 --screenshot` from an HTML mock, Noto Sans CJK KR;
  `og-v9.png`·`og-v8.png`·`og-v7.png`·`og-v6.png`·`og-v5.png`·`og-v4.png`·`og-v3.png` kept for rollback). The old `og.png` carried the pre-v3 English
  "AI proposes… human-in-the-loop" card and was removed 2026-09-06; a new
  filename is chosen on purpose each time the hero line changes so KakaoTalk/Slack
  scrapers don't keep serving the cached old card. Source: an HTML mock rendered
  in Chrome at 1200×630 — redo the same way if the hero line changes.

**Adding a page:** section + one route file; copy in `content.ko`; nav entry in
`site.ts` if it belongs in the nav. The header holds five links on purpose (v5,
2026-09-14; reordered 2026-09-29 so 검색 진단 leads) — 검색 진단, 데이터 피드, 요구사항 대조 엔진 (`/engine/` hub; also marked current on `/services/rtm/`
and `/services/miriboa/` via the nav item's `also` list, and those two pages show a
"요구사항 대조 엔진 › …" crumb), 블로그 (was 실측 노트 until 2026-10-07), 회사 — plus the
right-hand **문의 · 02-702-5795 button**
(`/contact/`; the English chrome keeps a `tel:` link there). Header labels come
from `content.navShort` (short forms) falling back to `nav`; footer/notes/work
keep the long `nav` labels. Seven links wrap between 821 and ~900px, which is
why 문의 became the button (2026-09-11) and `/work/` left the header
(2026-09-07). Footer column, home cards, "이 다음에" blocks and the notes link
what the header does not.

**`/work/` is 공개 작업 (open work) since 2026-09-14** (was 만든 것들): only public
repositories under the **sizlon** GitHub org, each with a one-word status (운영 사용 중 ·
명세 · 실험/보관). Private or not-yet-launched work (jeongsan, the crawler platform, the
table-extraction eval before its 10-06 gate) and the founder's personal-account repos
(`ngenieer/*`) stay off. Services and the systems behind them are introduced on the home
page and service pages — do not repeat them here.

**Service page blocks (2026-09-07 improvement pass, plan in
`~/Projects/docs/sizlon_io_개선_2단계_변경안.md`):** every service ends with an
"이 다음에 보통 필요한 것" block (`content.ko.services.<key>.next`) linking the
other two services — rendered even in RTM `brief` mode. Exception: the data-feed
page dropped it (and its "실측 노트" block) on 2026-10-07, owner decision. "실측 노트" sits right
under "진행". The search page carries a **free-scan entry** (`scan*` keys) that
reuses the contact form: `/contact/?service=search&scan=1#form` preselects the
topic, prefills `contact.scanTemplate` in the message box and prefixes the
submission with `contact.scanTag` — no backend or `topics` key change. Pages
with a visible FAQ also emit a `FAQPage` JSON-LD node.

**Notes (`/notes/<slug>/`, since 2026-09-06; labelled 블로그 / Blog since 2026-10-07 —
the URL stays `/notes/` on purpose, owner decision)** are the one long-form surface:
evidence articles hung off a service page. Body is Markdown in
`src/content/notes/<slug>.md` (collection `notes`, schema in
`src/content.config.ts`: title, description, date, service, optional `metaTitle`
— `<title>` only, for a search-intent phrasing while the h1 keeps the title).
`/notes/` and `/en/notes/` list the collection (`Notes.astro`, hreflang pair;
both in `lastmod.ts`). `Note.astro`
renders it with a `TechArticle` JSON-LD node (author = founder, publisher =
org). Rules: since 2026-10-07 a post no longer needs a measurement (owner
decision — the old 2026-07-26 "measurement only, no generic guides" rule is
lifted); numbers in a post still come only from an experiment record. Link a post
that belongs to a service from its service page via
`content.ko.services.<key>.notes`; add the URL to `lastmod.ts`. Experiment
files go in **one** place: if there is a public GitHub repository for the
experiment, link it and keep no copies here (`korean-tokenizer` →
sizlon/nori-user-dictionary-eval); only when there is no repository yet do
the files live under `public/notes/<slug>/` (`korean-tables`, until its
repository exists — see the 30-day gate in memory). Two copies drift. Language is decided by path: `notes/<slug>.md` is Korean
(`/notes/<slug>/`), `notes/en/<slug>.md` is English (`/en/notes/<slug>/`); the
same slug in both makes a translation pair and `Note.astro` emits the hreflang
pair through Base's `hreflang` prop (the only pages besides `/`↔`/en/` that
carry one). Add both URLs to `lastmod.ts`. The first note is `korean-tokenizer`
(experiment record in `~/Projects/docs/experiments/tokenizer-experiment-2026-09-06.md`); its
English twin is listed in `content.en.page.cases` (the /en/ "Case studies" block; every English note goes there).

## URLs and redirects

- **External links open in a new tab** via `ext(href)` from `src/i18n/utils.ts`
  (`target=_blank rel=noopener` for any `http(s)://` href — Miriboa included;
  2026-09-11 owner decision). Redirect stubs and the 404 Miriboa note stay same-tab.
- **Internal links always end in `/`** (`/services/search/`, `/work/#pipeline`,
  `/contact/?service=rtm#form`) — `trailingSlash: 'always'` in astro.config, and
  `scripts/check-dist-links.mjs` (runs as part of `npm run build`) fails the build
  on any internal `href` without one. GitHub Pages 301s `/about` → `/about/`, so a
  slash-less link costs a redirect on every click and crawl (found 2026-09-06:
  every nav/footer link on the site did this). Paths live in `src/config/site.ts`
  (nav, servicePages, legalLinks) and `content.ts` hrefs.
- **GitHub Pages cannot 301.** Real redirects are **Cloudflare Single Redirects
  rules** on the sizlon.io zone (six rules, listed in plan v3 §1). The hand-written
  stubs in `src/pages/**` (`meta refresh` + JS + canonical) are only the fallback
  for when a rule is missing — keep them until `scripts/smoke-live.sh` shows the
  301s, then they can go.
- **Stubs are `<RedirectStub target=… />`** (`src/components/RedirectStub.astro`):
  meta refresh + JS keep the fragment, the canonical is emitted **absolute and
  without the fragment** (Google ignores a canonical with `#…`, so
  `/services/data/#how` as a canonical was no canonical at all until 2026-09-06).
- **Stubs carry `canonical` + sitemap exclusion, never `noindex`** (2026-08-08,
  GSC-verified): `noindex` plus a canonical pointing elsewhere is a conflicting
  signal and Google may apply the `noindex` to the *target*. `SITEMAP_EXCLUDE`
  in `astro.config.mjs` is the only thing keeping stubs out of the index —
  when you add a stub, add its path there.
- **Never use Astro's `redirects:` config** — it emits `noindex` on the generated
  page and you cannot turn it off (the conflict above).
- **No two-hop redirects.** `/ko/*` variants of old product URLs go straight to
  the final destination (rules 1–4 before rule 6; same in `src/pages/ko/[...slug]`).
- **hreflang** exists for `/` ↔ `/en/` (automatic in Base.astro) and for note
  translation pairs (passed in by Note.astro); nothing else. The sitemap
  integration's `i18n` option is intentionally off — it would fabricate `/en/…`
  alternates for Korean-only pages.
- **Cloudflare caching (measured 2026-09-08):** HTML and the sitemap XML are
  `cf-cache-status: DYNAMIC` (never cached, no purge needed) and `_astro/`
  assets have hashed filenames. Only `public/` files (images, robots.txt,
  favicon) are cached for 4h — purge those URLs (Caching → Purge Cache →
  Custom Purge) when you change one, or verify with `?cb=$RANDOM`.

## Contact form

The form fetch-POSTs to the site backend at `svc.sizlon.io/api/contact`
(source: **sizlon-platform repo, `site-backend/`**). It verifies Cloudflare
Turnstile server-side, stores the submission, and emails hello@sizlon.io. The
backend requires `name`, `email`, `message`; `topic` is mapped through
`TOPIC_LABELS` there (keys here: `php` (added 2026-12-07 — backend first), `datafeed`, `search`,
`rtm`, `pilot` (Miriboa), `other`; the visible labels are situations since v4; the object order is the
select order). Adding a key means adding it to the backend table too — `tests/test_contact_topics.py` there
checks this repo's keys against it. Since 2026-12-10 the form also asks for site URL, symptom, repo access and urgency; those are not
sent as fields (the backend ignores unknown ones) but as labelled lines at the top of `message` —
`[서비스] [사이트] [저장소] [긴급도] [전화]` one per line, then `[증상]` and `[내용]` blocks (labels in
`contact.msgTags`; change a label and any parser reading the mail changes with it). Since 2026-12-18 there is
no separate AI search option; `?service=aisearch` maps to `search` through `contact.serviceParamAliases`. The form
prefixes the message with `[서비스] …` and `[전화] …` itself, so a topic is
never silently lost even if the backend table lags. Never remove keys from the
backend table — miriboa-site posts to the same endpoint.

## Phone

**Phone is a sales channel (rule reversed 2026-09-05, plan v3 §3.7).** Until
then 02-702-5795 was "business-registration display only": no `tel:` links, no
JSON-LD `telephone`, email-only support. Now: phone tops the hero and `/contact`,
`tel:` and JSON-LD `telephone` are on, staffed weekdays 09–18. Miriboa's site
keeps email-only. Do not "fix" a `tel:` link back out.

## Gotchas

- **Scoped styles vs `[hidden]`:** Astro-scoped CSS beats the UA
  `[hidden]{display:none}` rule; add a scoped `[hidden]{display:none!important}`
  when you toggle visibility via the attribute.
- **External scripts:** use `<script is:inline src="…">` so Astro leaves a CDN
  script untouched (e.g. the Turnstile api.js). There is no CSP on the site.
- **`getStaticPaths` is hoisted** — it cannot see other frontmatter constants.
  Put lookup tables inside it and pass results via `props`.
- **`public/robots.txt` must exist.** Without an origin robots.txt, Cloudflare
  serves a *managed* one that blocks GPTBot/ClaudeBot/Google-Extended and omits
  the Sitemap line — that was the live state until 2026-07-29.
- **404 is one file** (`dist/404.html`) for every path; it renders Korean and
  swaps to English client-side under `/en/`.

## Deploy

`deploy.yml` builds and publishes to GitHub Pages on every **push to `main`**
(and manual dispatch). There is no separate release step — merging to `main`
ships the site. After the v3 cut-over also: create the six Cloudflare rules,
purge cache, run `scripts/smoke-live.sh`, resubmit the sitemap in GSC (Domain
property) — and do not resubmit again while English URLs drop out; that is
expected.

## Astro reference

Full docs: https://docs.astro.build — most relevant here:

- [Routing / pages](https://docs.astro.build/en/guides/routing/)
- [Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Styling](https://docs.astro.build/en/guides/styling/)
- [Internationalization](https://docs.astro.build/en/guides/internationalization/)
