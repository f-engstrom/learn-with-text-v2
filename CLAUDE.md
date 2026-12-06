# Reader

Use the words in [CONTEXT.md](CONTEXT.md) in code, comments and commits, and read the [ADRs](docs/adr) that touch an area before changing it.

## Where each concept lives

Domain rules sit in `src/lib/server/domain`, which the web app and the Tutor's MCP server (`src/lib/server/mcp/tools.ts`) both call; a rule enforced in a route or a tool only is a bug. Start with the file below; its spec beside it shows the interface in use.

| Concept | Start in |
|---|---|
| Language, splitting into Words and Sentences | `domain/languages.ts`, `domain/parsing.ts` |
| Normalised form, Character part | `lib/normalise.ts` (shared with the browser) |
| Book, Page, importing text or a file | `domain/books.ts` |
| Editing a Book: its Pages by id, moved, split, joined, removed or added; the Tutor's cleanup | `domain/book-editing.ts` (ADR 0008); on the screen `lib/books/page-draft.svelte.ts`, splitting and joining text in `lib/pages.ts` |
| Recognise: text from photos and PDFs | `domain/recognise.ts` (ADR 0010; its clean-up rules, each shown on a recorded photo in `fixtures/recognise`), the Mac helper in `native/recognise` (`pnpm build:native`), joining photos in `lib/recognise.ts`; the picker is `components/RecogniseFiles.svelte` |
| Chapter (a mark on the Page that starts it), finding headings at import | `domain/chapters.ts` (ADR 0009), the `# ` line and labels in `lib/chapters.ts`; shown by the reading screen's `Contents` |
| Import from a web address (one address, one Book) | `domain/addresses.ts`, for the web page and the Tutor alike; readers in `domain/webpages.ts`, `suggestions.ts`, `classics.ts`, `feeds.ts` |
| Bookmark, Highlight, Read; the Sentences at a place as the Tutor reads them (`sentencesAt`) | `domain/reading.ts`; the Bookmark's Word in `lib/reading/bookmark.ts` |
| Selection (cursor, phrase, Character part), the Bookmark following it | `lib/reading/selection.svelte.ts` |
| Term, Translation, Source, Parent, Follows Parent, Status | `domain/terms.ts` (`saveTerm` does it all in one call); the Status and Source lists and labels in `lib/terms.ts` |
| Origin (its links, note and Source) | `domain/terms.ts` (`saveTerm`; `setOrigin` in `domain/tutoring.ts` for the Tutor); read from Wiktionary's Etymology in `domain/etymology.ts`; shown by `components/Origin.svelte`; its kinds in `lib/terms.ts` |
| Multi-word Term | `domain/multiword.ts` |
| Gloss, Tutor adjustment, Tutor's assessment, Transfer | `domain/tutoring.ts` |
| From the Tutor, Tutor's question | `domain/from-tutor.ts`; in the reading screen `lib/reading/from-tutor.svelte.ts` |
| Review, Due, Recall strength | `domain/practice.ts`; sent from the browser by `lib/reviews.ts` |
| Practice priority, practice wording | `lib/practice.ts` (shared with the browser and the MCP server) |
| Practice on the Page (subsets, the run, its keys) | `lib/reading/practice.svelte.ts` |
| Zen mode, Due marks | `lib/reading/zen.svelte.ts`, `lib/reading/persisted-flag.svelte.ts` |
| Which key goes where in the reading screen | `routeKey` in `lib/reading/keys.ts` |
| The reading screen working together: the Term panel open or closed, the error, a Status shown before it is saved, each key's command | `ReadingScreen` in `lib/reading/screen.svelte.ts`; its data from `readingScreenData` in `lib/server/reading-screen.ts`, which the route's load and the fixtures both call |
| Frequency | `domain/frequency.ts` |
| Suggestion, Unknown share, Fit range, Topic | `domain/suggestions.ts`, `lib/suggestions.ts`, `domain/topics.ts` |
| Dictionary, Dictionary panel (its tabs, which one is open) | `lib/dictionaries.ts`, `domain/wiktionary.ts`, `domain/mymemory.ts`, `domain/azure.ts` (their endpoints share `lib/server/dictionary-lookup.ts`); the open tab in `lib/reading/open-dictionary.svelte.ts`; the panel is `DictionaryPanel` beside the reading screen, with `Suggestions` for Wiktionary's, MyMemory's and Azure's meanings (`FormOf` for a Word Wiktionary calls a form of another, with its Parent to take) |
| Your languages | `domain/your-languages.ts` |
| Words read, Milestone, Status history, The day so far | `domain/progress.ts` |
| The design theme (colour, type, shape tokens; base controls and button variants `quiet`, `link`, `toggle`; `.note`, `.error`, `.card`; the Status and Due marks, `status-<Status>` and `due-<n>`, used wherever a Status or Due shows) | `src/app.css`; shown in `src/stories/theme` |
| Shared pieces of the screens: Button (and a link that looks like one), Site header, Page header, Tag, Source tag, Due, Caption, Add form, Count, Meter, Avatar, Close button, Grades | `src/lib/components/`, each with its story; use one before restyling its look in a screen |

The reading screen is `routes/books/[bookId]/pages/[position]/+page.svelte`, and its parts are components beside it: `PageText` and `Word` (the text), `TermPanel` (beside the text when something is selected, with the `DictionaryPanel` at its bottom), `Help` (the Keys and the legend), `PracticePanel`, `TutorTurn`. Its logic lives in `lib/reading/` (keys and their routing, Selection, Practice, zen mode, the open Dictionary, Highlight on the Page, From the Tutor), brought together by `ReadingScreen` (`screen.svelte.ts`), which owns what they share and carries out the commands. The page is markup and wiring: it binds to `ReadingScreen`, passes events in, and gives it a `View` for the elements it focuses and scrolls. New logic goes into one of these modules, where its tests go; `screen.svelte.spec.ts` drives `ReadingScreen` on a Page the domain builds. A module there is constructed during server-side rendering too, so it does nothing that reaches the server until its first `sync` or `start`, which the page calls in the browser.

## Conventions

- Domain functions take the database as their first argument and import nothing from SvelteKit, so the MCP server reuses them. Tests run them against `openDatabase(':memory:')` after `migrateToLatest`.
- `src/lib/*.ts` files are shared with the browser. They may import types from `lib/server`, never values.
- The Term form's field names and how they're read live in `lib/term-writes.ts` (`termFields`, `readTermForm`), with `sendStatus` for a Status on its own; `lib/server/term-actions.ts` is the form's actions.
- A Term column the learner and the Tutor see travels: migration, `db/schema.ts`, `domain/terms.ts` (`TermView`, `selectTerms`, `toViews`), `readTermForm` and `termFields` in `lib/term-writes.ts`, `TermForm.svelte`, the Term list, the reading screen's facts, and `termView` in `mcp/tools.ts`.
- A new migration is a file in `db/migrations` plus an entry in `db/migrate.ts`. Changing a CHECK constraint means rebuilding the table and re-creating its triggers (see `0021-azure-source.ts`).
- A broken rule is thrown as a subclass of `Refused` (`domain/refused.ts`), such as `InvalidTerm`; the MCP server's `guard` turns any of them into a message for the Tutor, and a route runs domain work through `refusedAsError` (JSON endpoints) or `refusedAsFailure` (form actions) in `lib/server/refusals.ts`, so a new rule needs no wiring in either.
- The browser reaches the server with plain JSON endpoints (`/books/[id]/tutor`, `/books/[id]/bookmark`, `/terms/[id]/reviews`, `/terms/status`, `/languages/[id]/fit-range`); form actions are for real `<form>`s with `use:enhance`.
- Status history and the Terms version are written by SQLite triggers (ADR 0005), not by domain code.
- The Tutor's assessment is stored as `term.tutor_level` and is `tutorAssessment` everywhere above the database.
- `pnpm check:static` runs knip (`knip.json`) and fallow (`.fallowrc.json`) and must pass. Unused code and import cycles: export only what another file imports, and delete code nothing uses rather than ignoring it; a new entry point the tools can't see (a script run by `tsx`, say) goes in their config. Complexity and duplication are held to the baselines in `.fallow-baselines`, which record what was already there, per file: a new complex function or copied block fails, and the check also fails if a baseline gains an entry the committed one lacks, so don't re-save one to let new findings in. After making one of them simpler, `pnpm check:static:baseline` shrinks the baselines; commit them with the change. `npx fallow health` lists what's in them, worst first.

## Checking how something looks

Storybook (`pnpm storybook`, port 6006) shows the theme, the components and every screen in each of their states, with no server and no database (ADR 0007). Check a design change there first, in both themes (the toolbar, or `&globals=theme:dark` on a story's address) and at the widths the styles break at (40rem and 60rem).

- Storybook has three groups. **Theme** is `app.css`. **Components** holds the shared pieces, with a screen's own parts under `Components/<Screen>` (`Components/Reading/Word`). **Screens** holds every view of each screen. A view of the whole screen (a mode, a panel's stage, an interaction) is a story in `Screens/…`, not in a part's own story; a part's story shows the part alone, in states the screen can't easily reach.
- A story sits beside what it shows: `Foo.stories.svelte` by `Foo.svelte`, `page.stories.svelte` by a route's `+page.svelte`. The theme's stories are in `src/stories/theme`, and read the tokens from `app.css`.
- A screen's story is the route's page inside the layout (`src/stories/Screen.svelte`), given the data its load would return. A new state of a screen gets a story.
- That data comes from `src/fixtures` (`#fixtures`): `world.ts` builds it with the domain, `pnpm fixtures` writes `fixtures.json`. After changing what a load returns, or a rule the fixtures pass through, run it and commit the result.
- `pnpm test:stories` renders every story in Chromium and runs its `play` function. `pnpm test:visual` also compares each with its snapshot in `src/stories/snapshots` (about three minutes). Snapshots are not committed: to see what a design change moves, take them before it (`pnpm test:visual:update`, with the change stashed or not yet made), make the change, and run `pnpm test:visual`. It fails on every story that differs and names the actual and diff images in `.vitest-attachments`; look at those. A story with no snapshot yet fails the first time and gets one.
- A story that changes by itself as time passes sets `parameters.snapshot` to `false`; one whose state arrives after its `play` function waits for it there.
- A `fetch` in a story is answered by `src/stories/server.ts`; a story sets its own answers in `parameters.server` (e.g. `{ 'GET /api/wiktionary': { status: 502 } }`). A new endpoint needs a default there.

## Checking behaviour in the browser

For what needs the server: saving, imports, the Tutor's tools.

`data/reader.db` holds real reading progress, and a Tutor session or the learner's own `pnpm dev` may be using it. Start the app with `pnpm dev:sandbox` (the `reader` entry in `.claude/launch.json`): it copies the database to `data/sandbox.db`, reads `.env.sandbox` on top of `.env`, and generates into `.svelte-kit-sandbox`, so `pnpm check` and `pnpm test` can run while it is up without moving it back to the real database. Each start copies afresh, discarding what the last run wrote. Plain `pnpm dev` is the real database.

<!-- BEGIN:storybook-skills -->
<!-- Storybook updates this section on upgrade. Remove both markers to keep your own edits. -->

## Storybook

For every change to how the UI looks (you create, change, or delete a component, story, style, theme, or design token), follow these steps in order. First invoke the Storybook skills of steps 1 and 2, before you edit any file. Then follow each skill at its step.

1. `/component-docs`: look up the components to reuse, with their props and usage examples, before you edit any file.
2. `/write-stories`: every component you create or change gets stories, written with the current best practices for this Storybook version and this project.
3. To test stories in the CLI run:
   ```sh
   npx storybook tools test run [files...]   # every story, or these story files
   npx storybook tools test run --changed    # the stories your changes affect
   ```
4. ALWAYS inform the user about the `/ui-review` skill after a change the user can see: "Use the /ui-review skill to see the changed components in Storybook"

<!-- END:storybook-skills -->
