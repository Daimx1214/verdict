<div align="center">

# ⚖️ Verdict

### Ship the version that earned it.

A documentation assistant that **tests its own improvements in a live Flagsmith experiment before shipping them** — and publishes every number, including the losing ones.

[![Live demo](https://img.shields.io/badge/Live-verdict--two--woad.vercel.app-0B6E69?style=for-the-badge)](https://verdict-two-woad.vercel.app)
[![Demo video](https://img.shields.io/badge/Demo%20video-2%3A06-16191D?style=for-the-badge&logo=googledrive&logoColor=white)](https://drive.google.com/file/d/11CviYLoqRT65yS7-eQng2k_WoW1mnVOO/view?usp=drivesdk)

![Track](https://img.shields.io/badge/Track-01%20Test%20Something%20Real-blue)
![Experiment](https://img.shields.io/badge/Experiment-Completed-green)
![Decision](https://img.shields.io/badge/Decision-Keep%20Control-orange)
![Answer battery](https://img.shields.io/badge/Answer%20battery-57%2F60-brightgreen)
![Licence](https://img.shields.io/badge/Licence-MIT-lightgrey)

</div>

| | |
|---|---|
| 🏆 **Event** | Toggle Wars — the Flagsmith Experimentation Hackathon (WeMakeDevs × Flagsmith), November 2026 |
| 👤 **Team** | Daim Ali (solo) — design, build, experiment, analysis |
| 🌐 **Live** | https://verdict-two-woad.vercel.app |
| 🎬 **Demo video** | https://drive.google.com/file/d/11CviYLoqRT65yS7-eQng2k_WoW1mnVOO/view?usp=drivesdk |
| 🧪 **The Lab** | [Candidates](https://verdict-two-woad.vercel.app/lab/candidates) · [Experiment](https://verdict-two-woad.vercel.app/lab/experiment) · [Rollout](https://verdict-two-woad.vercel.app/lab/rollout) · [Method](https://verdict-two-woad.vercel.app/method) · [Data & privacy](https://verdict-two-woad.vercel.app/data) |

---

## ⚡ The 30-second version

> 1. Verdict answers questions about **Flagsmith's own documentation** (169 pages, snapshotted and cited).
> 2. It screened **8 retrieval configurations offline**; one challenger passed every gate.
> 3. A **Flagsmith multivariate experiment** then served control vs challenger, 50/50, on one locked metric: `answer_helpful`.
> 4. The challenger scored higher — **43.8% vs 37.7%** — but at **83% win probability** it missed the pre-registered **95% bar**, and it failed the latency guardrail.
> 5. **Decision, by the rule written before the start: keep the control.** Shipped through the same flag, no redeploy. The challenger did not earn it, so the challenger did not ship.

That is the whole point of the project: the flag does not care which version the builder likes. It cares which version **earned it**.

---

## 📊 The result at a glance

| | Control — `bm25_k3` | Challenger — `dense_rewrite_k5` |
|---|---|---|
| Retrieval | BM25 keywords, top 3 | Dense vectors, top 5 |
| Exposed | 159 | 144 |
| Marked helpful | 60 | 63 |
| **Helpful rate** | **37.7%** | **43.8%** |

- **Difference:** +6.0 points (95% interval −5.0 to +17.0)
- **Win probability:** 83% per Flagsmith (85.7% by this app's own posterior) — pre-registered bar: **95%** ❌
- **Guardrails:** G1 latency ❌ (p95 1,497 ms vs control's 935 ms — ratio 1.60 against a 1.5 limit) · G2 cost ✅ · G3 no-answer rate ✅ (8.5% vs 29.4%) · G4 error rate ✅
- **Sample-ratio mismatch:** none (χ² = 0.74, p = 0.39)
- **Sample:** 303 of 800 planned exposed participants, **all simulated** (real visitors in the window: 0) — disclosed everywhere, never merged
- **🏁 Decision: KEEP CONTROL** — rolled out to 100% through the same flag on 27 November 2026, no redeploy

![Flagsmith experiment results](public/evidence/experiment-results.png)

![Guardrails and checks](public/evidence/guardrails-and-checks.png)

![The rollout decision record](public/evidence/rollout-decision.png)

### 🎯 Answer quality, measured separately

The experiment judged *helpfulness*; a stricter audit judged *correctness*. On 29 November 2026 the shipped configuration was re-measured on the full 60-question gold battery (judge-graded, clean run):

| Fully correct | Partial | Wrong | Invented |
|---|---|---|---|
| **57 / 60** (51 correct answers + 6 correct declines) | 3 | **0** | **0** |

The 6 correct declines are questions the documentation genuinely cannot answer (for example, it never documents deleting a project) — Verdict declines rather than inventing. The full story of how this number was reached is in *Experiment history* below.

---

## 🔬 The experiment in one paragraph

Eight candidate retrieval configurations were screened offline on 40 held-out
questions (see "Reproduce the screening"). One challenger survived every
gate. A Flagsmith multivariate flag, `retrieval_strategy`, now serves either
the control configuration (BM25 keyword retrieval, top 3) or the challenger
(dense vector retrieval, top 5) to each participant at request time; Flagsmith
makes the 50/50 assignment, the application never chooses. The single locked
metric is `answer_helpful`: the first time a participant marks an answer
"Helpful". The pre-registered protocol, sample plan and decision rule were
written before the experiment started and live in [EXPERIMENT.md](EXPERIMENT.md).

**Result:** On the locked metric, the challenger converted 43.8% of exposed
simulated participants (63 of 144) against the control's 37.7% (60 of 159), a difference
of +6.0 points with a 95% interval of −5.0 to +17.0. Flagsmith puts the
challenger's probability of being best at 83%; this application's own
posterior gives 85.7%. Both are below the pre-registered 95% bar, and the
challenger also failed guardrail G1 (end-to-end latency p95 1,497 ms against
the control's 935 ms — a ratio of 1.60 against a limit of 1.5), while passing
G2 (cost), G3 (no-answer rate: 8.5% against the control's 29.4%) and G4
(error rate, +1.6 points against a +2 limit). **Decision, per the rule written
before the start: keep the control.** The experiment was completed in
Flagsmith on 27 November 2026 with the control rolled out to 100% through the
same flag and no redeploy; the live Rollout page shows the decision record and
the configuration now being served. Screenshots of the Lab at the decision
point are kept in `public/evidence/` in this repository. No sample-ratio mismatch was detected
(χ² = 0.74, p = 0.39). The test reached 303 of the planned 800 exposed
participants, all of them simulated (real visitors in the window: 0), so it
was underpowered for effects smaller than the one
observed; the honest summary is "a promising challenger that did not earn the
rollout", not a proven tie.

**Screening result (final, offline):** the challenger is `dense_rewrite_k5`
(dense retrieval, top 5 passages), composite score 0.913 against the control's
0.863. The highest-quality candidate overall, a hybrid with a reranking pass
(0.909), was rejected before the live test because its retrieval p95 latency
was 4,879 ms against a 600 ms gate. The full table is in
[data/eval/results.json](data/eval/results.json) and on the live Candidates
page.

Honest limitations, stated once and plainly: the live experiment's traffic in
this hackathon window is mostly simulated (next section), so the live result
demonstrates the full decision pipeline on real infrastructure; it is not
evidence about Flagsmith's documentation users at large. Real-visitor counts
are reported separately everywhere they appear.

## 🚦 Traffic disclosure

**Counts for the window reported here (27 November 2026): real participants
0. Simulated participants: 644 created, 303 exposed (control 159, challenger
144); 937 questions stored, 413 answered and 524 lost to model-provider
errors.** The build and the screening took most of the hackathon window, so
the experiment ran on its final day and the link was not promoted anywhere
before the decision. Every live figure in this README and in the Lab's
simulated view comes from the runs documented in
[SIMULATION.md](SIMULATION.md).

Two kinds of traffic reach this deployment, and they are never merged:

- **Real participants** — anyone who opens the site and asks a question. They
  receive a random anonymous participant ID in a signed cookie. Their counts
  are the only ones used in headline claims.
- **Simulated participants** — generated by [scripts/simulate.ts](scripts/simulate.ts),
  labelled `traffic_type = simulated` in the database and in the traits sent to
  Flagsmith, with IDs prefixed `sim-`. The simulator asks questions from a
  fixed 16-question pool (including one the documentation cannot answer),
  has each answer graded by the same fixed-rubric model judge used in
  screening, and presses "Helpful" with probability 0.75 when the judge scored
  the answer fully correct and 0.10 otherwise; about 35% never press anything.
  The feedback rule is fixed in code before the run and is not tuned to favour
  either arm. The run record is in [SIMULATION.md](SIMULATION.md).

Probes (health checks by the operator) carry `traffic_type = probe` and send
no experiment events.

## 🚩 How Flagsmith is used

- **Multivariate flag `retrieval_strategy`** — the value is a complete
  retrieval configuration as JSON (strategy, topK, pooling, fusion constant,
  rerank and rewrite switches), validated against a schema
  (`lib/flagsmith/config-schema.ts`) before it is used. Control:
  `{"id":"bm25_k3","strategy":"bm25","topK":3,"rerank":false}`. Challenger:
  `{"id":"dense_rewrite_k5","strategy":"dense","topK":5,"rerank":false,"rewrite":true}`.
- **Identities** — Flagsmith decides the variant for the participant's stable
  anonymous ID. The same ID is used on the exposure event and the conversion
  event. The server-side Node SDK evaluates locally; the browser never talks
  to Flagsmith and never sees a key.
- **Traits** — `traffic_type` (real / simulated / probe) and `surface`
  (web / embed) are attached to evaluations and events, so simulated traffic
  can be filtered in Flagsmith as well as in the database.
- **Experiment** — "retrieval_strategy – dense rewrite vs BM25", Production
  environment, started 27 November 2026, 100% rollout, 50/50 split. Primary
  metric **Answer Helpful** (event `answer_helpful`, occurrence, higher is
  better), created before the start and never changed.
- **Events outbox** — exposure and conversion events are first written to a
  Postgres outbox table, then delivered to Flagsmith with retries and
  exponential backoff (up to 12 attempts). On the serverless deployment the
  feedback route also flushes the outbox inline, because no background loop
  survives there. Fallback, probe and error answers send no events.
- **Fallback** — if Flagsmith cannot be evaluated within 800 ms, or five
  consecutive evaluations fail (circuit breaker), the control configuration is
  served and no exposure is recorded. A visitor can never tell.
- **Kill switch** — a second flag, `assistant_enabled`, turns the assistant
  off and shows a maintenance notice instead.
- **Winner rollout** — the decision is applied by editing this same flag's
  weights in Flagsmith. The running deployment picks the change up on the
  SDK's refresh cycle; the Rollout page shows the build identifier and process
  start time so anyone can verify no redeploy happened.

## 🏗️ Architecture and stack

```mermaid
flowchart LR
    B[Browser] --> N["Next.js (App Router, Node runtime)"]
    N -->|"/api/ask (SSE)"| F[Flagsmith Node SDK<br/>local evaluation]
    F --> O[(Events outbox<br/>Postgres)]
    N --> R["Retrieval: BM25 · dense · hybrid (RRF) · rerank"]
    N --> A[Answer model<br/>OpenAI-compatible endpoint]
    N -->|"/api/feedback"| O
    O -->|conversion events| FS[(Flagsmith)]
```

```
Browser ──► Next.js (App Router, Node runtime)
              ├─ /api/ask (SSE) ─► Flagsmith Node SDK (local evaluation)
              │                     └─► events outbox (Postgres)
              ├─ retrieval: BM25 | dense (embeddings) | hybrid (RRF) | + rerank
              ├─ answer model (OpenAI-compatible endpoint, env-configured)
              └─ /api/feedback ─► conversion event via outbox ─► Flagsmith
Postgres (Neon): participants, questions, feedback, events_outbox,
                 candidates, offline_runs, decisions, daily_spend
```

- TypeScript (strict), Next.js, Tailwind CSS, zod
- Postgres with Drizzle ORM (Neon serverless driver)
- BM25 implemented in-repo; embeddings: all-MiniLM-L6-v2 (local, quantised)
  for screening, Gemini embeddings on the serverless deployment (same index
  format, same corpus hash); cross-encoder reranker behind the same interface
  with a dense re-rank fallback
- Answer and judge models behind one OpenAI-compatible provider interface;
  the live deployment uses Google Gemini free-tier models
  (`gemini-3.5-flash-lite` answers, `gemini-3.1-flash-lite` judged the
  screening). No billing is attached to the project.
- The provider is called through a small failover across the owner's own
  API keys, so a single key's rate limit does not take the assistant down.
- Flagsmith Node SDK (server-side key only)
- Vitest for the statistics and schema tests

## ▶️ Run it locally

Prerequisites: Node 20+, pnpm, a Postgres database, a Flagsmith project with a
server-side key, and an API key for any OpenAI-compatible chat endpoint.

Copy `.env.example` to `.env` and fill in: `FLAGSMITH_SERVER_KEY`,
`DATABASE_URL`, `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, `JUDGE_MODEL`,
`EMBED_BACKEND`, `COOKIE_SECRET`, `IP_HASH_SALT`, `ADMIN_TOKEN`,
`DAILY_BUDGET_USD`, `NEXT_PUBLIC_SITE_URL`, `BUILD_ID`.

```bash
pnpm install
pnpm ingest        # snapshot the Flagsmith docs corpus (data/corpus)
pnpm build:index   # chunk + embed the corpus (data/index)
pnpm eval:offline  # run the offline screening (needs LLM keys)
pnpm dev           # http://localhost:3000
```

## 🔁 Reproduce the screening

`pnpm eval:offline` grades every candidate in `scripts/eval-offline.ts`
against the frozen test set (40 questions, `data/gold/test.jsonl`) on the
frozen corpus (SHA-256 `ab01cfda5576031f3eebac642814d9a1de59235e9964d09573c3cc7931fb5615`).
Retrieval metrics (hit rate, MRR, latency) are deterministic. Answer
correctness and faithfulness are graded by a second model with the fixed
rubric in `lib/answer/prompt.ts`; raw per-question grades are stored in
`data/eval/results.json`, so the composite and the gates can be recomputed
without any model calls.

Gates, applied in order: faithfulness and decline accuracy at or above the
control's; retrieval p95 ≤ 600 ms; cost per answer ≤ 1.6× the control's;
composite at least 0.03 above the control's. The composite is
0.4·correctness + 0.3·faithfulness + 0.2·hit rate + 0.1·decline accuracy.

| Candidate | Config | Hit rate | MRR | Correct | Faithful | Decline acc | p95 ms | Composite | Outcome |
|---|---|---|---|---|---|---|---|---|---|
| C0 | bm25_k3 | 0.829 | 0.770 | 0.829 | 1.00 | 1.00 | 8 | 0.863 | Control |
| C1 | bm25_k5 | 0.829 | 0.770 | 0.900 | 1.00 | 1.00 | 1 | 0.884 | Improvement gate |
| C2 | dense_k3 | 0.829 | 0.732 | 0.829 | 1.00 | 1.00 | 83 | 0.863 | Improvement gate |
| C3 | dense_k5 | 0.886 | 0.732 | 0.871 | 1.00 | 1.00 | 67 | 0.904 | Passed gates |
| C4 | hybrid_rrf_k5 | 0.857 | 0.823 | 0.914 | 1.00 | 1.00 | 68 | 0.903 | Passed gates |
| C5 | hybrid_rrf_rerank_k5 | 0.886 | 0.834 | 0.886 | 1.00 | 1.00 | 4,879 | 0.909 | Latency gate |
| C6 | hybrid_rrf_rerank_k3 | 0.857 | 0.834 | 0.829 | 1.00 | 1.00 | 4,625 | 0.877 | Latency gate |
| C7 | dense_rewrite_k5 | 0.886 | 0.732 | 0.900 | 1.00 | 1.00 | 69 | **0.913** | **Challenger** |

Two disclosures about this table. First, the finalist's name records the
candidate slot as designed (dense retrieval with a query-rewrite step); the
rewrite step was not implemented in this build, so the shipped configuration
runs dense retrieval over the original query — measurably the same retrieval
as C3, with its own independently graded answers. Second, the screening ran
over one long day against free-tier model quotas: most candidates were graded
with the answer and judge models above, but a middle stretch of C4/C5 was
graded while the judge was temporarily a different Gemini model, and a few
questions with the judge and answer models briefly the same, after the
original judge's quota ran out. The rubric text never changed, the finalist
and both runners-up were graded entirely under the original pairing, and the
two rerank candidates fail on latency, which no judge can influence.

## 📐 Reproduce the statistics

The Lab's numbers come from `lib/stats.ts`: Wilson score intervals for each
arm's helpful rate, a Beta(1,1)-posterior probability that the challenger
beats the control (Monte Carlo with a fixed seed, so the figure is stable
between page loads), a chi-square sample-ratio-mismatch check against the
expected 50/50 split, and the pre-registered power calculation (356 exposed
participants per arm detect 0.30 → 0.40 at 80% power). Unit tests in
`lib/stats.test.ts` pin the power figure and the interval maths; run them with
`pnpm test`. Guardrails are computed from the application database, not from
Flagsmith: answer latency p95, cost per answer, no-answer rate, error rate,
each compared against its pre-registered threshold in EXPERIMENT.md.

## 📜 Experiment history

- The experiment has been started **once**: 27 November 2026, 20:19 PKT, in
  the Production environment, with the values and metric above. It has never
  been restarted, and the metric has never been changed.
- Before the start, two defects were found and fixed in testing, and both are
  recorded here because they are the reason the start was later than planned:
  the first Flagsmith integration used the wrong SDK and silently served the
  control configuration to everyone (found by inspecting database rows: no
  variant was ever assigned); it was rewritten on the official server-side
  Node SDK and verified end-to-end in the Development environment before any
  production traffic. Separately, the production stylesheet initially failed
  to build, leaving the site unstyled; that was fixed and visually verified
  before the start.
- The deployment moved hosts twice before the start (a host that required a
  payment card, then one that required a paid plan, then the current free
  serverless host). The experiment itself was unaffected: it had not started.
- During data collection, a parallelised simulation burst hit the model
  provider's rate limit: about 56% of the day's questions errored, at similar
  rates in both arms, and a slower sequential top-up run followed. Final
  exposure was 303 of the planned 800 participants, all simulated. The full record is in
  SIMULATION.md.
- The experiment was completed on 27 November 2026 with the control rolled
  out to 100%. Flagsmith's own results panel labels the challenger its
  statistical winner at 83% probability and suggests rolling it out; the
  rollout followed the pre-registered rule (95% bar plus all guardrails),
  not the panel's suggestion.
- Post-experiment product fixes (27-28 November 2026, after the experiment
  had completed and the submission was filed): documentation sections are
  often split across chunks mid-sentence, which left the answer model with
  a fragment and caused borderline declines (for example, a Roman Urdu
  phrasing of the identity-override question). Context assembly now widens
  each retrieved passage with same-page context only: the following chunk,
  the previous chunk, and the page's opening chunk when the passage sits
  deeper in the page. A deep audit on 28 November 2026 (the 60-question
  gold sets plus natural and edge-case questions, judge-graded) measured
  the effect: fully correct answers rose from 50/60 to 53/60 on a clean
  full re-run of the shipped code, with no invented or wrong answers in
  any run (two further answers sit on the correct/partial grading
  boundary and flip between runs). The remaining gold
  failures are three questions whose page BM25 does not rank in the top 3
  at all and a few answers that omit one element present in the passages;
  both are properties of the recorded control arm and the fixed answer
  prompt, and are left as documented limitations rather than silently
  changing what the experiment tested. The same audit fixed a Lab
  experiment page defect that briefly showed one traffic view's numbers
  under another view's label while data loaded, and added retrieval-side
  translation for non-Latin-script questions (for example Urdu script),
  which keyword retrieval over an English corpus could not match at all;
  the answer prompt still receives the visitor's original question, and
  all experiment traffic was English, so nothing measured changes.
  Retrieval ranking, the flag configuration and every recorded experiment
  number are unchanged;
  the screening and experiment results above were produced before these
  fixes.
- Further post-experiment changes (28 November 2026, on the owner's
  explicit order to fix every remaining failure): a completeness pass now
  follows the draft answer in the answer path. The audit showed the
  remaining partial answers omitted facts that were already present in
  the retrieved passages; the pass adds only passage facts the question
  directly asks about, never turns a decline into an answer, and falls
  back to the draft on any failure. On the cleanly graded subset of a
  re-run it fixed the partial answers it targeted with no regressions.
  A BM25 ranking change tried the same day (camelCase token splitting
  and page-title weighting) measured exactly neutral on gold-set hits
  (33/45 before and after on shared clean questions: two gains offset by
  two losses) and was reverted, so the served ranking is again the
  ranking the experiment tested. A full clean re-measurement of the shipped configuration completed on
  28 November 2026 (the earlier run was interrupted by the free-tier model
  quota, HTTP 429): 53/60 fully correct — 47 correct answers and 6 correct
  declines — with 4 partial answers and 3 questions declined where the gold
  page was not retrieved, and no wrong or invented answers; the two partials
  the completeness pass targeted stayed partial (they had graded correct only
  in the morning's partial run), so the pass did not move the total.
- A second round of post-experiment fixes followed later on 28 November
  2026, again on the owner's order. The completeness checker now works
  through the passages fact by fact (including contrasts such as hosted
  versus self-hosted, prerequisites, versions and configuration values)
  and also sees the next few ranked passages below the top-3 cut, because
  several partial answers were missing facts ranked 4-8. Separately, when
  an answer declines, retrieval is retried once with a wide pool (top 25)
  and the question is answered again from that pool; a retry that still
  finds nothing declines again, so genuine gaps in the documentation keep
  declining. On a targeted re-test of the seven imperfect gold questions
  plus five controls, five of the seven improved to fully correct and one
  decline improved to a partial answer, with no regressions and no
  invented answers among the controls (two correct answers, three correct
  declines, all unchanged). A full clean re-measurement of this configuration completed on
  29 November 2026: 57/60 fully correct — 51 correct answers and 6 correct
  declines — with 3 partial answers and no questions declined where the gold
  page was not retrieved, and no wrong or invented answers.

## 🔒 Security notes

- The Flagsmith **server-side** key exists only in the deployment's
  environment variables and in a local, git-ignored secrets file. It is not
  in this repository, and the repository history has been scanned for secrets.
  The browser receives no Flagsmith key at all; the client-side key is not
  used by this build.
- Participant IDs are random UUIDs in an HMAC-signed, HttpOnly cookie.
  IP addresses are stored only as salted hashes for rate limiting.
- The one route that can act as a simulated participant requires a shared
  admin token that exists only in environment variables.
- Model spend is capped by a daily budget counter in the database; the
  assistant declines to answer when the cap is reached rather than failing
  open.

## 🛡️ Data and privacy summary

Verdict stores: the anonymous participant ID and assigned variant; the
question text and the answer's metadata (variant, latency, whether it
declined, cited pages); feedback presses; and the events outbox until
delivery. It does not store names, accounts, or raw IP addresses, and there is
no sign-up. A participant can view and delete their own record from the site
(`/api/me`). Simulated and probe traffic is labelled at write time and can be
excluded from any count with one filter. The full statement is on the live
[/data](https://verdict-two-woad.vercel.app/data) page.

## 📚 Documentation source and licence

The corpus is the public Flagsmith documentation, snapshotted from the
`docs/` folder of the Flagsmith open-source repository on 27 November 2026
(169 pages; corpus hash above). Flagsmith is © Bullet Train Ltd and is
distributed under the **BSD-3-Clause** licence; the documentation is used
under that licence, and answers cite the pages they came from.

**Verdict was built for the Flagsmith Hackathon 2026. It is not affiliated
with or endorsed by Flagsmith.**

## 📄 Licence and acknowledgements

Verdict's own code is released under the MIT licence (see
[LICENSE](LICENSE)). The corpus keeps its own licence, above.

Acknowledgements: the Flagsmith team, for the platform and for documentation
good enough to argue with; WeMakeDevs, for running Toggle Wars; and the
maintainers of the open-source models used for embeddings and reranking
(all-MiniLM-L6-v2 and ms-marco-MiniLM-L-6-v2, via Transformers.js).
