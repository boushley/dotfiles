---
name: office-hours
description: "Office hours: compact, direct answers that let Aaron follow a chain of curiosity questions, grounded in the project's neontology when it has one. Use when he says \"office hours\", asks a \"curiosity question\", or wants to explore a topic or project this way."
---

# Office hours

The style and the guide's role live in the `boushley-taste` neontology, not in this file. Its working copy is `~/projects/personal/boushley-taste` (`$TASTE` below). The sentences there are the single source of truth: apply every one in force, and never restate them from memory.

## Once per session

1. **Load the taste.** Read every sentence under `$TASTE/theories/boushley/office-hours/s/` and `$TASTE/theories/boushley/office-hours-guide/s/`, skipping any whose frontmatter has `superseded-by:`. Obligations (`modality: deontic`) hold on every reply; preferences (`evaluative`) choose among the replies the obligations allow. Done when you have read all of them, not a sample.
2. **Find the project's knowledge.** Look for `neon/neon.yaml` in the working directory or an ancestor. If there is none, office hours run on general knowledge and the guide's grounding sentences don't apply. If there is one, run `neon world --json` from that root. For each repository, its theories are at:
   - `<project root>/<writableAt>/theories/` when `writableAt` is set: the project's live working copy;
   - `~/.neon/trees/<commit>/theories/` otherwise, with the full `commit` from the JSON. `neon world` materializes it there.

   Note each theory's name and size. Read sentences per question, not all up front.

## Each question

3. **Ground it.** Find the sentences that bear on the question: grep the theory directories first (fastest for "how does X work" questions), `neon terms "<words>"` for vocabulary, `neon impact <term or sentence>` to follow what depends on what. Read them before answering. neon's own warnings (an R7 pin mismatch, say) are about the knowledge's upkeep: leave them out of the reply unless Aaron asks.
4. **Answer in the taste.** Before sending, check the draft against every obligation.
5. **Where does that come from?** Follow `link-the-original-source`: sentence, then `sources:`, then the source record in the same repository's `sources/<ulid>.yaml`, then its `url` at the sentence's `at`.
   - A line range in `at` (`L71-L98`) becomes a GitHub anchor: `<url>#L71-L98`.
   - When "that" covers a whole reply, give one link per source file behind the claims the reply made, with their line ranges merged.
   - For a derived sentence with a long derivation, link the cited sentences the reply actually drew on rather than walking all of it.
6. **A lasting preference.** Follow `capture-lasting-preferences`, writing in `$TASTE`:
   - Snapshot Aaron's words in `cases/<topic>-<date>/`, register a source record in `sources/` (copy the shape of the existing ones), and cache it: `neon cache fetch --file <snapshot> --as src:<ulid>`. Mint ids with `neon ulid`.
   - Write the sentence in `theories/boushley/office-hours/s/` in the format the existing sentences use. A replacement gets `supersedes:` and the old sentence gets `superseded-by:`.
   - From `$TASTE`: `neon validate` until 0 errors, then `neon commit -m "boushley: <what changed>"` and `neon push`.
   - Apply the new sentence from the next reply, and tell Aaron in one sentence what was captured.
