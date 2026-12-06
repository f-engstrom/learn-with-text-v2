# Reader

A personal tool for learning languages by reading: you read real texts, look up words you don't know, and record what you know about each word or phrase so later texts show your progress.

## Language

### Texts

**Language**:
A language being studied, with its own rules for splitting text into words and normalising them, and its own dictionaries.

**Book**:
A text you have imported to read, in one Language, split into Pages. It comes from pasted text, Recognised photos or files, a web address or a Suggestion; one from the web keeps its address.
_Avoid_: Text, document, article (an article becomes a Book once you pick it)

**Recognise**:
To read the text in photos, PDFs or text files on the server, in a Language, into the text box of a new Book or of "Add Pages here" (or for the Tutor, `recognise_files`), to check before it becomes Pages. A photo is one printed page: its page number and the edges of a facing page are left out, Words hyphenated at line ends joined, a paragraph made a line, and the next photo's text follows on. The photos aren't kept.
_Avoid_: Scan (that's the hardware), OCR, read (a Page is Read)

**Page**:
One readable chunk of a Book, in order; the unit you open and mark as read. A Page keeps its Read mark and the Bookmark when you move it or change its text on the Book's edit screen; a `---` line in it splits it into Pages, the first keeping it. The Tutor may clean up a Book's Pages too, but not one that is Read.
_Avoid_: Text (Lute's name for it), chapter (that's a run of Pages)

**Chapter**:
A run of a Book's Pages, from a Page marked as starting one to the next such mark, with an optional title (untitled, it is "Chapter n"). A Chapter always starts a Page; Pages before the first mark are in none, and Chapters don't nest. Headings like "Chapter 3", "Глава 3" or "IV", a `# ` line, or a web page's `<h2>`s mark them when a Book is created, the heading staying in the text; you mark them on the edit screen, and the Tutor may mark them on Read Pages too.
_Avoid_: Section, part

**Sentence**:
One sentence of a Page, in order, as split by its Language's rules. Multi-word Terms never cross a Sentence boundary.

**Bookmark**:
Where you are in a Book: its current Page and Sentence, and the Word (or phrase) you last selected in that Sentence, if any. The reading screen and the Tutor both use the same Bookmark; the one moved most recently, in any Book, is where you are now.
_Avoid_: Position, resume point, current page

**Selection**:
The Word, phrase or Character part you have picked on the Page. The Term form and the Status keys act on it, and the Bookmark follows it.
_Avoid_: Cursor (that's the Word the keys are on)

**Highlight**:
A run of one or more Sentences on one Page that the Tutor points you to, or a passage within them (such as one clause), with an optional short note. A Book has at most one; it lasts until the Tutor replaces or clears it, or you mark its Page Read. It never moves the Bookmark.
_Avoid_: Selection (that's yours), focus, annotation

**Word**:
One word-like piece of a Page as produced by its Language's splitting rules. Punctuation, spaces and numbers are not Words. Words joined by a hyphen are one Word (почему-то).
_Avoid_: Token (except when talking about the parser)

**Character part**:
One or more characters within a Chinese Word, picked in the Term form when the segmenter joined characters you want as their own Term (我 in 我的). Its Term shows where it stands as a Word on its own; the Word it came from still reads as one Word.

**Normalised form**:
The form of a Word or phrase used for matching: lowercased with the Language's normalisation rules applied (e.g. Russian stress marks removed). Reading always shows the original text.

### Knowledge

**Term**:
A Word or Multi-word Term you have made a judgement about. Unique per Language by its Normalised form.
_Avoid_: Word (for the saved thing), vocabulary item, card

**Multi-word Term**:
A Term made of two or more consecutive Words within one sentence, with only whitespace (or nothing) between them, e.g. "в течение" or a Chinese word the segmenter split apart. Where Multi-word Terms overlap on a Page, the longest one wins, and ties go to the one that starts first.
_Avoid_: Phrase, expression, MWE

**Unknown**:
The state of a Word that has no Term. Unknown is not a Status; there is no record of it.
_Avoid_: Status 0, new word

**Status**:
How well you say you know a Term: Learning 1–4, Known, or Ignored. Only you set it; the Tutor and the Reader may suggest a change.

**Known**:
The Status for a Term you no longer need help with. Covers both "learned" and "already knew it".
_Avoid_: Well known, learned, status 5/99

**Ignored**:
The Status for a Term that shouldn't count as vocabulary at all (names, numbers, foreign words).

**Translation**:
One short meaning attached to a Term; a Term has an ordered list of them. Each Translation has a Source.
_Avoid_: Definition, gloss (except for what the Tutor says during a session)

**Source**:
Who added a Translation: you, Wiktionary, MyMemory, Azure, or the Tutor.
_Avoid_: Origin, author

**Pronunciation**:
An optional reading aid on a Term, such as pinyin for Chinese or a vowelled spelling for Farsi.
_Avoid_: Romanization, reading

**Parent**:
The Term a Term is a form of, usually its dictionary form (читала → читать). A Term has at most one Parent.
_Avoid_: Lemma (fine in conversation, but the model says Parent), root, base

**Follows Parent**:
A per-Term choice, off by default, that makes a Term and its Parent share one Status.

### Reading

**Read**:
A Page is Read once you mark it so. Marking a Page Read can optionally make every remaining Unknown Word on it Known, except Words that sit inside a Multi-word Term on that Page. Editing a Book can take a Read mark away but never adds one.
_Avoid_: Done, finished, completed (for Pages)

**Zen mode**:
The reading screen with only the text, plain and centred, for reading without the tools. Tapping a Word shows its Translations in a tooltip instead of opening the Term form; the controls appear while you move. Practising leaves it.
_Avoid_: Focus mode, reader mode

**Unknown share**:
The fraction of a Book's (or a Suggestion's) distinct Words that are Unknown.
_Avoid_: Unknown percent, difficulty

**Suggestion**:
A text the Reader found for you to read in a Language, from Wikipedia, a Feed or its Classics, shown with its Unknown share and length. Picking a Suggestion imports it as a Book. A text you already have as a Book is never suggested again.
_Avoid_: Recommendation, candidate, article

**Fit range**:
The range of Unknown share, set per Language, that a Suggestion should fall in to count as a good fit (5–15% unless you change it). Suggestions are ranked by fit, then by Topic, then by length (one to three Pages is best).
_Avoid_: Level, difficulty

**Topic**:
A subject you like reading about, entered once in English and used to look for Suggestions in every Language.
_Avoid_: Interest, tag, category

**Feed**:
A news feed (RSS or Atom) configured for a Language, which Suggestions can come from. Some are built in; you can add and remove them.
_Avoid_: Source (that's who added a Translation), channel

**Classic**:
A short, well-known public-domain work (a story, fable or essay) built into the Reader for a Language and read from Wikisource, which Suggestions can come from. It is shown with its author and imported whole, without Wikisource's notes.
_Avoid_: Book (that's what it becomes once picked), literature, work

**Dictionary**:
A lookup source for the selected Word or phrase, opened in the Dictionary panel. Three are built in, **Wiktionary** (English Wiktionary definitions), **MyMemory** (MyMemory's free translations of the text itself, machine-made or from its translation memory) and **Azure** (Azure Translator's dictionary entries, or a machine translation when it has none): each suggests meanings you add as a Translation with one click, with that Dictionary as its Source. The others are configured for a Language and show their own page, in the panel or a window, to copy from and paste as a Translation; a configured Wiktionary page shows beneath Wiktionary's suggestions.

### Tutoring

**Tutor**:
Claude running this project's reading-tutor skill, which reads and changes the Reader through its MCP tools. It owns teaching notes (level, chunk size, weak spots, patterns learned); the Reader owns Books, Bookmarks and Terms.
_Avoid_: AI, assistant, bot

**Tutor's question**:
What the Tutor asks you in the reading screen, in the text under its Highlight: one to four questions, each typed, a pick among two to four options, or an exercise (words to put in order, gaps to fill in a sentence, words to match with meanings), with feedback on your last answer above them. You answer every question, or ask the Tutor something of your own instead. A Book has at most one; the next replaces it. Later folds it away until you open it or the Tutor asks again; dismissing it puts the Tutor aside: the question and the Highlight leave the screen until the Tutor asks again.
_Avoid_: Prompt, quiz, card

**From the Tutor**:
What the Tutor has put in front of you for a Book: its Highlight and its Tutor's question, either or both. Dismissing it puts the Tutor aside and clears both; they come back only when the Tutor sets a Highlight or asks again.
_Avoid_: Tutor card, Tutor state, Tutor channel

**Gloss**:
A short meaning the Tutor offers for a Word during a session. It is offered only for Unknown Words and Learning 1–2 Terms, and is saved as a Translation with Source Tutor.

**Tutor adjustment**:
A step in the Tutor's assessment of a Term: up one after you answer correctly about it, down one after a miss, none after a hard-won answer. It never changes your Status; for a Learning Term the answer also counts as a Review.

**Tutor's assessment**:
How well the Tutor judges you know a Term, from your answers, on the Status scale (Learning 1–4 or Known). Shown beside your Status; empty until the Tutor has asked about the Term.
_Avoid_: Tutor status, score

**Transfer**:
How hard a Term is to carry over from Your languages, judged by the Tutor in two parts: its form (is there a look-alike?) and its concept (does the meaning map one-to-one?), each easy, medium or hard, with an optional reason.
_Avoid_: Difficulty (that's Transfer and Frequency together), cognate score

**Origin**:
Where a Term's word comes from, or what it is related to in other languages: a fact about the word, where Transfer is about you. An ordered list of links, each a kind (loanword, inherited, derived, calque or cognate), a language named in words ("Ottoman Turkish", "Proto-Slavic") and the word there, with a note for the story and one Source (you, Wiktionary or the Tutor). Wiktionary's Etymology is offered in the Dictionary panel, never saved by itself; the Tutor may replace its own or Wiktionary's Origin but not yours. A Term that Follows Parent shows its Parent's Origin. A language that is one of Your languages is marked.
_Avoid_: Etymology (fine for Wiktionary's section), cognate score, roots

**Your languages**:
The languages you already know, which Transfer and the Tutor's bridges are measured against. You or the Tutor add them as they come up.

### Practice

**Review**:
One graded recall of a Term: Missed, Hard or Got it. Reviews come from practice on a Page, the review in the Term list, and Tutor questions; reading past a Word is not a Review.
_Avoid_: Test, card, rep

**Due**:
A Term is Due when its schedule, built only from its Reviews, says it needs another one. Only Learning 1–4 Terms are scheduled; a Term that Follows Parent shares its Parent's schedule. How overdue it is shows as a mark on the Word.
_Avoid_: Scheduled, pending

**Recall strength**:
How well the Reviews show you know a Term: how many days the memory holds, and your chance of recalling it today. Shown on the Status scale beside your Status and the Tutor's assessment, as a measurement; it never sets either.
_Avoid_: Memory score, mastery

**Frequency**:
How common a Word is in its Language, as a band (top 1,000, top 5,000, top 20,000, rare) from a frequency list.
_Avoid_: Rank (fine for the list itself), popularity

**Practice priority**:
The order Due Terms come up in: Frequency first, then Transfer (harder first), then how overdue. It only orders; it never hides a Term.

**Practice**:
Going through Due Terms on a Page with the cursor, in a subset you choose (by priority, a paragraph, the Highlight, most overdue), recalling each in its Sentence and grading it as a Review.

**Dictionary panel**:
The part of the Term panel with a tab for each Dictionary, at most one open, kept as you move between Words and for each Language. With none open nothing is looked up.

### Progress

**Words read**:
The Words on the Pages you've marked Read, each Page counted once, on the day it was last marked Read.
_Avoid_: Reading volume, word count

**Milestone**:
A Words read total in a Language worth marking (10,000, 25,000, 50,000, 100,000 and on to 3 million), chosen because a few hundred thousand Words read meets the common Words often enough to learn them.
_Avoid_: Achievement, badge, level

**Status history**:
Every change of a Term's Status, from its creation to its deletion, whoever made it. Terms saved before the history began count from the day they were saved, at their present Status.
_Avoid_: Log, audit trail

**Known Terms**:
How many Terms in a Language are Known, now or at the end of a past day (from the Status history).
_Avoid_: Known words (a Term may be a phrase), vocabulary size

**Reading day**:
A day on which you marked a Page Read, made a Review or saved a Term in a Language. Days without one are simply not Reading days; nothing counts them as missed.
_Avoid_: Streak, active day

**Due forecast**:
How many Terms come Due on each of the next fourteen days, with everything already Due counted today.
_Avoid_: Workload, backlog

**The day so far**:
What today added in a Language: Words read, new Terms (saved at Learning 1–4), Terms now Known, and Reviews. Shown after you mark a Page Read.
_Avoid_: Session summary, daily report
