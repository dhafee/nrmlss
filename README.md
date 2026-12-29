# NRMLSS

Health research, personal health tracking, and NRML model integration.

## Getting started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Local AI storage on macOS

The [product plan](docs/nrml-product-kickoff.md) uses a separate SSD for large model files, synthetic datasets and Hugging Face caches. The web application and database run independently of this drive.

The project reads the mount path (`NRML_AI_VOLUME`) and volume UUID (`NRML_AI_VOLUME_UUID`) from the Git-ignored file `.env.ai.local`. On another Mac, use `diskutil info /Volumes/A003` to check the mount point and Volume UUID. Run these commands from the project root.

```sh
npm run ai:storage
npm run ai:run -- node -p 'process.env.NRML_MODELS_DIR'
```

Use `npm run ai:run -- <command> [arguments]` for AI tools. The launcher checks the connected drive before starting the command. It exposes `NRML_MODELS_DIR` and `NRML_DATASETS_DIR` under `NRMLSS-AI` for explicit file paths and directs the [Hugging Face caches](https://huggingface.co/docs/huggingface_hub/package_reference/environment_variables) to `NRMLSS-AI/cache`. Tools launched directly keep their default settings. Authentication stays in its existing location. Keep personal records and secrets off this drive. Stop AI tools before ejecting it.

### Auth + database

Local Postgres database `nrmlss` with Better Auth (email codes) and Drizzle.

1. Ensure Postgres is running on `localhost:5432`
2. Copy env values from `.env` (already created locally):
   - `DATABASE_URL`
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL`
3. Push schema:

```bash
pnpm db:push
```

4. Visit:
   - [/signup](http://localhost:3000/signup)
   - [/login](http://localhost:3000/login)
   - [/app](http://localhost:3000/app) (requires approval)
   - [/content](http://localhost:3000/content) (private IG post studio, requires approval)

Useful scripts:

```bash
pnpm db:push
pnpm db:seed
pnpm db:studio
```

Product schema notes live in [`src/db/SCHEMA.md`](src/db/SCHEMA.md).

### Email sign-in with Resend

Set `RESEND_API_KEY` in the server's untracked `.env.local` or deployment secrets and restart Next.js. The default sender is `NRMLSS <noreply@nrmlsss.com>`. Set `RESEND_FROM_EMAIL` to override it with an address on a [verified Resend domain](https://resend.com/docs/dashboard/domains/introduction). Keep both variables server-side.

Email codes are required for new sign-ins. With Resend configured, visit `/signup` to verify an address and request app access. Codes expire after five minutes and allow three attempts. Returning members can use `/login`. The app, development preview, content studio and dashboard actions require an approved, verified account. Existing members must also request access.

Sign in at `/app/access` with the verified reviewer address `info@nrmlsss.com` to approve, decline or revoke access. Review actions take effect on subsequent server requests. Email notifications are best effort. The reviewer inbox controls access, so restrict mailbox access accordingly.

### Contact form

The package build runs the form and approval migrations on Vercel production only, after Next builds. This requires a reachable PostgreSQL DATABASE_URL and permission to create missing tables and indexes. If setup fails, check the build log for the database error code. Custom build commands that skip the package build must run the migration step separately. If public.user is absent, the migration initializes the app schema from the Drizzle baseline inside the same transaction. It leaves neon_auth untouched. Preview environments need separate setup.

`/touchpoint` saves inquiries to the separate `contact_inquiry` table. Use `scripts/contact-inquiry.sql` to add only this table and its index to an existing database, or use the normal Drizzle setup. Review messages in Drizzle Studio with `pnpm db:studio`. Repeated messages and more than three inquiries from one email address in ten minutes are blocked.

When Resend is configured, investment inquiries notify `divine@nrmlsss.com`, research and clinical inquiries notify `research@nrmlsss.com`, and other inquiries notify `info@nrmlsss.com` with the visitor’s email as the reply address. The database is the inbox even if email delivery is unavailable. Notifications are not retried automatically.

## Personal dashboard

The signed-in dashboard at `/app` reads seven UTC calendar days of snapshots. Daily check-ins store optional sleep hours, energy (1–10), and steps in `daily_snapshot.meta.checkIn`. Saving replaces that day's manual fields and preserves other metadata and device readings. Blank values are missing. Daily snapshot values and self-reports remain separate. Device ingestion should preserve the check-in key when updating metadata.

Use `/app/preview` in development for a synthetic week. Edits stay in React state until reload. With the loopback gateway enabled, [/app/preview?tab=nrml](http://127.0.0.1:3015/app/preview?tab=nrml) opens Ask NRML on the original server-generated sample readings. Approve those readings once for the conversation, then ask natural-language questions and follow-ups. Reload after editing to restore the original week.

Ask NRML is a health conversation, not a general chatbot. It answers from the approved readings, keeps a short history, cites the dates and values it used, and refuses diagnosis, treatment, and emergency assessment. The model may choose which observations matter, and the app writes the figures. Signed-in conversations are stored so a later visit can continue. If the week's readings change, approve them again before sending.

### Biomarkers

Open the [Biomarkers demo](http://127.0.0.1:3015/app/preview?tab=biomarkers) for example results and weekly readings. The directory includes 42 lab markers plus sleep, resting heart rate, HRV, steps and energy. The example trends are isolated from personal imports. Signed-in users see their confirmed Vision results and compatible completed lab orders. A measurement links to its report in Labs. Source files are not retained.

Only consecutive exact values in the same unit on distinct collection dates are charted. Enter the numeric reference interval printed on the lab report during review if available. Older reports without ranges remain valid. Suggested intervals are never automatically saved.

### NRML Vision

Open **Labs → NRML Vision**. In development, [try the preview](http://127.0.0.1:3015/app/preview?tab=labs) and confirm both example reports to compare them. Preview history is in memory and resets on reload. Examples are not compared with personal imports.

Use `pnpm install`, `pnpm db:push` and `pnpm dev`. The dev and build scripts prepare the same-origin PDF.js and Tesseract workers, fonts and English OCR assets in `public/vision-runtime/`. Include that directory in deployments. If invoking Next directly, run `node scripts/vision-assets.mjs` first.

- Select or drop one PDF (up to 20 pages), PNG or JPEG up to 10 MB, or a UTF-8 text report up to 500 KB. Unlock protected PDFs before importing.
- The browser extracts text, uses English OCR for images and sparse PDF pages, and identifies supported test names, numeric results and units. This is a rules-based reader, not clinical image interpretation. Complex layouts, scans, and unsupported tests may result in omissions or mistakes. Review the original, page references, units and collection date. Correct or remove results and add missed supported markers before confirming. Import separate collection dates separately.
- Only the confirmed collection date, marker IDs, values, units, entered reference ranges and page numbers are saved to the signed-in account. Remove an import from Result history to delete its stored results.
- Comparisons use the previous collection date for the same marker, including compatible completed lab orders. Different units, inequality results and ambiguous prior dates do not produce a numeric change. Definitions are educational, not medical advice. Use synthetic reports for testing.

#### Optional local MedGemma check

Start NRML One and Next in development as below. The controls are limited to local development on `127.0.0.1` or `localhost` with the exact loopback One configuration. The production build and remote summary gateways do not enable this feature. In preview, **Try an example report** uses a built-in synthetic text sample. Sign in at `/app` to check other files.

1. During review, select **Get a second reading with MedGemma**. The browser reader works independently. Preview one rendered PDF page, re-encoded image or editable TXT excerpt (up to 1,200 UTF-8 bytes). Remove identifiers before importing an image or PDF. Visible identifiers are included in the preview.
2. Only the explicit send button submits that content through the local app to the authenticated `/vision` endpoint. It does not submit the original PDF, filename or other pages. The adapter uses the checkpoint's 280-token vision setting and does not persist reports. Dense pages may be downscaled or incomplete. If offline or busy, continue with browser results.
3. Check suggested values, dates, units and reference ranges against the original. Apply individual suggestions, then confirm the draft. To retain a range, enter the interval printed on the report. A match between readers is not clinical validation.
4. From history, **Ask NRML about this report** opens a separate, temporary conversation. Approve it separately from weekly readings. Named tests, comparisons and definitions use the browser's loaded records and glossary. For indirect questions, local MedGemma can select relevant tests from their names and your question. Do not type identifying information. No lab measurements are attached to that request, and no lab turns are stored in weekly chat.

### NRML Audio

Open [the Audio demo](http://127.0.0.1:3015/app/preview?tab=audio) on the development Mac with the One service running. Choose **Try a sample**, record speech or upload a browser-decodable audio clip up to 20 seconds and 10 MB. Playback and editing stay in the current view. Copy any text you want to keep before leaving.

The browser sends mono 16 kHz PCM through the local app to the authenticated loopback adapter. The same MedGemma 2 E4B checkpoint handles speech. The app does not write clips or transcripts to the database. The included sample is synthetic. This is a transcription prototype, so verify wording and numbers before using the text.

### NRML Scholar and Atlas

In development, [Scholar](http://127.0.0.1:3015/app/preview?tab=scholar) sends public topic keywords to Europe PMC to retrieve PubMed records with abstracts. Use short topics and omit personal details. Excerpts are extracts, not a systematic review. [Atlas](http://127.0.0.1:3015/app/preview?tab=atlas) requests current weather and CAMS air quality estimates and seven days of history from Open-Meteo using fixed city coordinates. These are modeled estimates, not personal exposures. Coverage counts days with a daily high or at least one PM2.5 value.

Neither search requires the model drive. If available, the local adapter can rank passages. No sample studies or environmental values are served on provider failure. For commercial use configure a paid Open-Meteo subscription with server-only OPEN_METEO_API_KEY. The free endpoints are for noncommercial evaluation. See https://open-meteo.com/en/pricing.

### NRML Visual on Apple silicon

Open [Labs → NRML Visual](http://127.0.0.1:3015/app/preview?tab=visual) on the development Mac. This uses a [community 4-bit export](https://huggingface.co/dhairyashil/FLUX.1-schnell-mflux-4bit) of [FLUX.1 Schnell](https://huggingface.co/black-forest-labs/FLUX.1-schnell) with MFLUX. Illustrations can be inaccurate and are for education only.

1. Connect the [configured drive](#local-ai-storage-on-macos). With uv and Python 3.11 available, run `npm run ai:visual:setup` once. The isolated runtime lives in `.visual-runtime`. The pinned weights and tokenizers use about 9.6 GB under `NRML_MODELS_DIR/flux-schnell-4bit`. Rerun setup to resume an interrupted transfer and verify the files.
2. Run `npm run dev -- -H 127.0.0.1 -p 3015`. No persistent image server or API key is required. Keep the drive attached during generation and avoid running other large models at the same time.
3. Enter a non-identifying description, choose a style and generate. Download the PNG before reloading or generating another image. The worker runs offline with a six-minute time limit. It receives the description and style only. The app does not add generated images to lab history.

### Optional local CellGemma

The Cell tab walks through public examples: A549 with trametinib or panobinostat, or K562 with a MYC, TP53, EGFR, KRAS, PTEN, or MDM2 knockdown. Local runs also return residual change values for the listed genes. Hugging Face can cover the two drug examples only. Other compounds and freeform SMILES are not accepted.

1. Keep the [A003 model drive](#local-ai-storage-on-macos) connected. The 4-bit MLX export lives at `NRML_MODELS_DIR/cellgemma-mlx-4bit`.
2. Install the APFS runtime once with `uv venv --python 3.12 --seed .cell-runtime` and `uv pip install --python .cell-runtime/bin/python mlx==0.32.5 mlx-lm==0.32.2 transformers==5.25.0 huggingface-hub==2.5.0 numpy==2.5.5 safetensors==0.8.0`. If installing from an exFAT cache, delete AppleDouble files (`._*`) under `.cell-runtime` before importing Transformers.
3. Run `npm run ai:cell` and wait for the listening message. In another terminal run the app as usual. Use Ctrl+C in the model terminal before disconnecting the drive.

This conversion is community-maintained. A 128-token preview on the development M4 used about 5 GB peak MLX memory and finished in about 14 seconds after a 7-second load. Quantization can change gene ranks. Hugging Face remains the fallback when the adapter is stopped.

### Run NRML One locally

The local prototype runs MedGemma 2 E4B on the Mac CPU. The model chooses observations relevant to a general weekly question. The adapter and Ask NRML calculate the figures and discard unrecognized model output. Metric-specific questions are answered from the approved readings. It supports weekly comparisons, not diagnosis or treatment. Keep the SSD connected until the service exits.

1. With Python 3.11 on PATH, install the runtime if missing using `python3.11 -m pip install --target .nrml-runtime litert-lm-api==0.21.0`. Place the single standard 4,692,606,976-byte checkpoint under the external models folder.
2. Set `NRML_GATEWAY_URL=http://127.0.0.1:3117/summarize`, `NRML_MODELS=one` and a private random `NRML_API_KEY` in Git-ignored `.env.development.local`. The app and adapter share this file. These settings are already configured on the development Mac.
3. Run `npm run ai:one` and wait for the listening message. In another terminal run `npm run dev -- -H 127.0.0.1 -p 3015`. Use Ctrl+C in the model terminal before disconnecting the drive.
4. Test with `PYTHONPATH=.nrml-runtime python3.11 -B -m unittest discover -s tests -p '*_test.py'` and `node --test tests/*.test.mjs`.

### Optional NRML gateway

The NRML tab calculates averages and first/latest readings locally. No model is bundled. To connect a compatible service, set these server variables in `.env.local` and restart Next.js. Enable only the models your service implements.

```dotenv
NRML_GATEWAY_URL=http://127.0.0.1:3117/summarize
NRML_API_KEY=replace-with-your-service-key
NRML_MODELS=one,pulse,motion
```

The URL is a complete POST endpoint. Remote URLs must use HTTPS. Plain HTTP is supported for local loopback development. Requests use a Bearer token and a 15-second timeout. A signed-in person must approve each request. The server reloads their readings, checks the approved values, and sends only the question and selected model's measurements. The question is free text and may contain sensitive information. Use a service authorized for that data. Test with synthetic accounts before enabling real records.

Example request and matching response

```json
{
  "version": 1,
  "task": "summarize_readings",
  "model": "pulse",
  "question": "Summarize my sleep and recovery readings.",
  "readings": [
    { "date": "2026-12-24", "metric": "sleepHours", "value": 7.5, "unit": "hours", "source": "Self-reported" }
  ]
}
```

```json
{ "model": "pulse", "summary": "You reported 7.5 hours of sleep on December 24." }
```

The summary must be plain text of 1–4,000 characters. The endpoint must implement its own model routing and safeguards. Limit summaries to the supplied observations. The local One adapter has been tested with synthetic data.

Field definitions and model-specific allowlists live in `src/lib/health-signals.mjs`. One receives all supported numeric metrics. Pulse receives sleep, recovery, resting heart rate and HRV. Motion receives steps and strain. Medical records, uploaded files, raw sensor streams and lab results are excluded from the weekly summary integration.

Run `node --test tests/health-signals.test.mjs` to test input validation, date handling, model routing and response checks.

Public waitlist, preorder interest and newsletter signups use the `site_signup` table. Run `psql "$DATABASE_URL" -f scripts/sql/site-signup.sql` once per database before deploying, or apply the equivalent Drizzle schema. A unique index combines email, signup type and product. New entries notify info@nrmlsss.com through Resend after storage. A repeated signup succeeds without a second notification. No payment, reservation or automated mailing campaign is created.
