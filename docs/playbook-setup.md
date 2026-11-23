# The Practitioner Growth Playbook: setup

Status of the three milestones in the brief:

| Milestone | State |
| --- | --- |
| 1. Functional prototype | Done and verified in the browser. |
| 2. Secure data capture | Code written and its failure paths tested. **The Google Sheets connection has never been tested end to end, because no credentials exist yet.** |
| 3. Editorial and launch QA | Blocked on the owner decisions at the bottom of this file. |

Until step 5 below is finished, a reader who consents to share their answers
gets an honest failure: the endpoint returns 503, the page says the submission
did not complete, and their results stay on screen. Nothing is silently lost
and nothing false is reported.

---

## What exists

| Path | What it is |
| --- | --- |
| `/practitioner-growth-playbook` | Landing page. |
| `/practitioner-growth-playbook/workbook` | The ten-stage workbook. |
| `/practitioner-growth-playbook/results` | The roadmap, read back from the browser. |
| `/practitioner-growth-playbook/privacy` | Product-specific data notice. |
| `/api/playbook-submit` | Submission endpoint. |

| File | What it is |
| --- | --- |
| `content/playbook.json` | All prose: landing page, every stage, the consent panel, the privacy notice, and the result copy library. Edit freely. |
| `lib/playbook-schema.ts` | Question ids, option sets, and the validator used on both sides. |
| `lib/diagnostic-config.ts` | Thresholds and the version string. |
| `lib/diagnostic.ts` | The diagnostic itself. Pure and deterministic. |
| `lib/playbook-storage.ts` | Browser-local persistence. |
| `lib/google-sheets.ts` | Service-account Sheets adapter and the sheet headers. |
| `scripts/diagnostic.test.ts` | Scenario tests. |

All four pages carry `robots: noindex, nofollow` and none is in the sitemap,
matching how the rest of the practitioner work is handled. To make the landing
page public, delete the `robots` block in
`app/practitioner-growth-playbook/page.tsx` and add the route to
`app/sitemap.ts`. Leave the workbook, results and privacy pages unindexed.

## Running the tests

```bash
npx tsc -p scripts/tsconfig.test.json && node .test-build/scripts/diagnostic.test.js
```

46 checks, covering every scenario in section 7 of the brief: each diagnostic
outcome, the at-capacity override, unknown versus zero, thin review evidence,
malformed input, and spreadsheet formula injection.

---

## Connecting Google Sheets

### 1. Create the spreadsheet

One spreadsheet, six tabs, named exactly:

`Submissions`, `Metrics`, `Reflections`, `ConversationReviews`,
`ClientOrigins`, `DeletionRequests`

Put the header row from `SHEET_HEADERS` in `lib/google-sheets.ts` into row 1 of
each tab, in that order. The code appends below whatever is already there, so
the headers must match the column order in that file.

### 2. Create a service account

In the Google Cloud console: a project, then the Google Sheets API enabled,
then a service account with a JSON key. You only need the email address and
the private key from that JSON file.

### 3. Share the spreadsheet with it

Share the spreadsheet with the service account's email address, as Editor.
This is the step people forget: without it every write fails with a 403.

### 4. Set the environment variables

In Vercel, and in `.env.local` for local work:

```
GOOGLE_SHEETS_CLIENT_EMAIL=<the service account address>
GOOGLE_SHEETS_PRIVATE_KEY=<the private key, \n escapes are fine>
PLAYBOOK_SPREADSHEET_ID=<the id from the spreadsheet URL>
```

The private key never reaches the browser. Keep it out of any
`NEXT_PUBLIC_` variable.

### 5. Test it end to end

Complete the workbook, tick "Share my answers", submit, and confirm a row
appears in all five tabs with the same `submission_id`. Only after seeing
those rows is the integration working. Do not announce it before that.

---

## What the endpoint does

- Refuses anything without explicit `consentToSubmit: true`.
- Silently discards bot submissions that fill the hidden honeypot field.
- Rate limits to 5 submissions per IP per 10 minutes.
- Rejects bodies over 200 KB.
- Re-coerces every answer through the schema, so nothing from the browser is
  trusted, and **recomputes the diagnostic server-side** rather than storing
  whatever result the browser claimed.
- Writes with `valueInputOption=RAW` and additionally escapes any value
  starting with `=`, `+`, `-`, `@`, tab or newline, so a reader's answer can
  never execute as a spreadsheet formula.
- Returns success only after every append has been confirmed.
- Never logs the request body.

### Limits worth knowing

**Idempotency is best effort.** The browser sends a stable key and the server
remembers it in memory, which stops a retry after a dropped response from
writing twice. That memory is per serverless instance, so two concurrent
requests landing on different instances could still produce two rows. Google
Sheets cannot enforce uniqueness itself. If duplicates ever matter, deduplicate
on `submission_id`.

**Rate limiting is also per instance**, for the same reason. It stops one
client hammering one instance. Anything stronger belongs at the edge.

**Deletion is manual.** A `DeletionRequests` tab exists, but removing someone's
data means deleting their `submission_id` rows from all five tabs by hand. A
spreadsheet is not a privacy management system.

---

## Decisions still needed before this can be public

1. **The Google Sheet**, per the steps above, and how long submissions are kept.
2. **Legal review** of the privacy notice at
   `/practitioner-growth-playbook/privacy` against the Swiss FADP and, for EU
   readers, the GDPR: lawful basis, retention schedule, vendor disclosure.
   The notice is written to be accurate about what the code does; whether it
   is sufficient is a lawyer's call.
3. **The practitioner story in stage 4.** The brief asks for a verified
   250 to 350 word story from Daniel, Lukas or Alina. None exists, so the card
   is omitted rather than filled with an invented or hypothetical example.
4. **The two-practitioner story in stage 3.** Currently runs without names or
   figures. The original guide reports 20 videos in 20 days; using that, or
   naming anyone, needs their permission first.
5. **The Practitioner Game details.** The brief proposes eight practitioners,
   February to August 2027, two live group calls a month, CHF 300 a month for
   six months, CHF 1,800 in total, same total upfront plus one bonus private
   strategy session. The playbook does not state any of this yet, and
   `content/practitioner-game.json` still has an empty `investment` array.
6. **German.** English only for now. All copy sits in `content/playbook.json`,
   so a German version is a sibling file plus `/de` routes. Note that the
   language switcher is hidden on English-only pages, which is handled by
   `EN_ONLY_PREFIXES` in `components/Nav.tsx`: remove the entry when the
   German version exists.
7. **Keystatic.** The playbook copy is deliberately **not** wired into
   Keystatic. Keystatic deletes any field absent from its schema on save, and
   `content/playbook.json` is large and deeply nested, so a partial schema
   would quietly destroy most of the copy the first time it was saved. Edit
   the JSON directly until a complete schema is written and tested.
8. **Analytics.** Events are emitted (`playbook_start`, `section_complete`,
   `diagnostic_complete`, `results_export`, `program_cta_click`,
   `submission_success`, `submission_failure`) and forward to Vercel Analytics,
   Plausible or gtag if any of them is ever added. None is installed, so today
   they are no-ops. No event carries free text, an email address or a revenue
   figure.
