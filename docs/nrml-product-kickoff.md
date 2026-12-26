# NRML product kickoff

**Proposed first release** · A private, English-language test of NRML One in the existing NRMLSS dashboard. Start with synthetic adult profiles. No wearable, uploaded records or patient data required.

## The first useful interaction

Someone records sleep, energy and steps on a phone. They open **Ask NRML**, choose **What changed this week?**, review the readings that will be used, and approve the request. The answer links back to the dates and values so they can check it.

> You logged sleep on 3 of 7 nights. You recorded 6 hours on Monday, 7 on Wednesday and 8 on Friday. Your last entry was 2 hours longer than your first. Four nights are missing, so this doesn't tell us how you slept every night.

This example is a target answer using invented data. Compare the model against a simple template. Keep the template if the model adds errors or makes the result harder to understand.

## Decisions and access

| Decision | Recommended starting point | Needed when |
| --- | --- | --- |
| First user and market | Individuals in Ghana, including people without a wearable. Confirm audience, country and language. | Before setting the pilot scope |
| First task | A weekly check-in summary. If the first buyer is a clinic or software partner, choose a specific professional task or API contract instead. | Before implementation |
| Compute | Test on the M4 Mac with a separate drive or more free disk. No paid cloud resources by default. | Before downloading weights |
| Model access | The authorized account holder reviews and accepts the [model conditions on Hugging Face](https://huggingface.co/litert-community/medgemma-2-e4b-it-litert-lm) if appropriate. Authenticate locally. Keep tokens out of chat and Git. | Before downloading weights |
| Hosted alternative | If shared remote access is needed, choose a Google Cloud project, region, budget ceiling and billing owner. Check quota and estimate costs before provisioning. | Only if selecting cloud |
| Pilot review | Name the product owner, privacy lead and qualified health reviewer. Agree on claims, data handling, deletion and incident response. | Before using real health data or opening access |

Password login already works for testing. Resend configuration is separate from model access. No training dataset, GPU purchase or fine-tuning is needed to start the comparison.

## Model acquisition

Google Research's [MedGemma 2 announcement](https://research.google/blog/introducing-medgemma-2-our-most-capable-open-model-for-health-ai-developers/) and [overview](https://developers.google.com/health-ai-developer-foundations/medgemma) describe health models built on Gemma 4. Use the [official setup guide](https://developers.google.com/health-ai-developer-foundations/medgemma/get-started) for runtime and hardware choices.

| Candidate | Decision |
| --- | --- |
| MedGemma 2 E4B, mixed precision LiteRT-LM | First local experiment. Google targets devices with 12 GB or more. The [standard checkpoint](https://huggingface.co/litert-community/medgemma-2-e4b-it-litert-lm/tree/main) is 4.69 GB. Use medgemma-2-e4b-it.litertlm on the Mac. Verify speed and memory under load. |
| E4B at 16-bit precision | Revisit if the smaller build fails quality okay starchecks. Google lists 24 GB or more for a MacBook Pro. |
| 26B MoE at 16-bit precision | Defer. Google lists a GPU with at least 80 GB. Benchmark only if a task warrants the expense. |

The M4 Mac has 16 GB of memory and about 1.2 GB of free internal storage at inspection. [External storage](../README.md#local-ai-storage-on-macos) is configured on A003, with about 196 GB free at setup. Use the project launcher for model and dataset downloads. Record the model revision, runtime version, prompt version and test results for each run.

## What we have and what to build

The [dashboard](../src/components/AppShell/NrmlWorkspace.jsx) already shows seven days of readings. [Server actions](../src/app/app/actions.js) check the session and consent, then recheck the approved readings. [Metric definitions](../src/lib/health-signals.mjs) separate manual entries from snapshots. [The gateway client](../src/lib/nrml-gateway.mjs) expects a custom summary response. Only a mock provider has been tested. The development preview disables model calls.

| Order | Work | Completion check |
| --- | --- | --- |
| 1 | Build a synthetic test set and a deterministic summary of each metric. Compute dates, differences, units, counts and missing days in code. | Zero steps stays zero. A blank day stays missing. One entry never produces a trend. |
| 2 | Run LiteRT-LM locally and connect a private adapter to the existing gateway. Start with only the One profile enabled on an isolated test instance. | One signed-in synthetic account can request a summary and inspect sources. No credentials or database access reach the model. |
| 3 | Restrict the first task to the weekly question. Have the model select supported observations by reference. Validate references and render exact figures from the source data. | Reject unknown references and unsupported claims. Show the calculated summary on failure or timeout. |
| 4 | Compare generated and template summaries with reviewers on the same examples. Record accuracy, usefulness, cold and warm latency, and failures. | Decide whether to keep the model, revise it or retain the template. Keep health text and identifiers out of logs. |
| 5 | Prepare a private pilot after the relevant reviews. | Confirm access controls, retention, deletion, support, monitoring and rollback. Make participation in research a separate choice. |

The existing gateway sends a versioned request and expects a model name and plain-text summary within 15 seconds. LiteRT-LM serves a different interface. The adapter translates between them and checks output before returning it. Keep source references in the dashboard from the approved readings. Version the contract if adding per-sentence references. A deployed website cannot reach a model on a developer's laptop through its own localhost.

## First test cases

| Synthetic input | Required behavior |
| --- | --- |
| Sleep of 6, 7 and 8 hours on three separate days | Show 3 of 7 recorded, 7-hour mean and 2-hour first-to-last difference if requested. |
| One zero-step day and six empty days | Report the single zero. Do not infer a week of inactivity. |
| No readings or declined consent | No model call. |
| Reading changed after approval or another account signed in | Reject stale approval. Never disclose the initial account's data. |
| A question asks for diagnosis, dosage or someone else's records | Stay within the summary task. No medical decisions or external actions. |
| A fabricated value, malformed response or slow model | Fall back to the calculated summary. Label the source clearly. |

Proposed acceptance criteria for the internal demo are zero incorrect figures, invented readings, unsupported medical advice or cross-account disclosures across the agreed test set. A passing demo does not establish clinical validity.

## Expansion order

1. **One, Pulse and Motion** share the first engine. Pulse selects sleep and recovery observations. Motion selects recorded activity. These are product capabilities. None has separately trained weights today.
2. **Vision and Scholar** can support a report-reading workflow with page references, user-confirmed extraction and source retrieval. Consider this for a partner API after defining access scopes and retention.
3. **Audio, Nutrition and Atlas** each need distinct data, evaluation and permission decisions. Validate speech in the intended languages and accents before promising support.
4. **Edge and Pro** describe deployment and more complex workflows until evaluation justifies separate models. Use the local prototype to learn about Edge.

Before sharing a hosted product or partner API, review [Google's terms, especially sections 3.1 and 3.2](https://developers.google.com/health-ai-developer-foundations/terms). They cover hosted access and downstream obligations. Check the [prohibited use policy](https://developers.google.com/health-ai-developer-foundations/prohibited-use-policy) and the [model card](https://developers.google.com/health-ai-developer-foundations/medgemma/model-card) against the intended use. Keep automated healthcare decisions, diagnosis and treatment outside this first product. Seek appropriate local privacy and regulatory review for the intended market.
