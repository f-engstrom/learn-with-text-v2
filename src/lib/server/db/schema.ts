import type { Generated } from 'kysely';

export interface LanguageTable {
	id: Generated<number>;
	name: string;
	/** BCP 47 code, used for segmenting and lowercasing. */
	code: string;
	/** Moves on with every change to the Language's Terms, Translations or Reviews (by trigger). */
	terms_version: Generated<number>;
	right_to_left: number;
	/** JSON object mapping characters to their replacement ('' removes them). */
	character_map: string;
	/** The Fit range for Suggestions, as Unknown shares from 0 to 1. */
	fit_min: Generated<number>;
	fit_max: Generated<number>;
}

export interface BookTable {
	id: Generated<number>;
	language_id: number;
	title: string;
	created_at: string;
	/** The Bookmark: 1-based Page position, and 1-based Sentence position on that Page. */
	bookmark_page: Generated<number>;
	bookmark_sentence: Generated<number>;
	/** The Word or phrase last selected in the Bookmark's Sentence, as written; null if none. */
	bookmark_word: string | null;
	/** When the Bookmark last moved; null if it never has. */
	bookmarked_at: string | null;
	/** The Tutor's Highlight: Page position and first and last 1-based Sentence; all null if none. */
	highlight_page: number | null;
	highlight_first: number | null;
	highlight_last: number | null;
	highlight_note: string | null;
	/** A passage within the Highlight's Sentences, as written; null when it covers them whole. */
	highlight_text: string | null;
	/** When the Highlight was set; null if there is none. */
	highlighted_at: string | null;
	/** The web address a Book came from; null for pasted text and files. */
	url: string | null;
}

export interface PageTable {
	id: Generated<number>;
	book_id: number;
	/** 1-based page number within the Book. */
	position: number;
	text: string;
	/** When the Page was marked Read; null while it isn't. */
	read_at: string | null;
	/** How many Words the Page has, for Words read. */
	words: Generated<number>;
	/** The title of the Chapter this Page starts, empty for an untitled one; null if it starts none. */
	chapter: string | null;
}

export interface SentenceTable {
	id: Generated<number>;
	page_id: number;
	/** 1-based order within the Page. */
	position: number;
	text: string;
}

export type StatusValue = 'learning1' | 'learning2' | 'learning3' | 'learning4' | 'known' | 'ignored';

/** A Language's frequency list, 1 being the most frequent. */
export interface FrequencyTable {
	language_id: number;
	normalised: string;
	rank: number;
}

/** One change in the Status history (ADR 0005), written by triggers on `term`. */
export interface StatusChangeTable {
	id: Generated<number>;
	term_id: number;
	language_id: number;
	/** null when the Term was created. */
	from_status: StatusValue | null;
	/** null when the Term was deleted. */
	to_status: StatusValue | null;
	changed_at: string;
}

export type GradeValue = 'missed' | 'hard' | 'got';
export type ReviewSourceValue = 'page' | 'list' | 'tutor';

export interface ReviewTable {
	id: Generated<number>;
	term_id: number;
	grade: GradeValue;
	/** Where the Review happened: practice on a Page, the Term list, or a Tutor question. */
	source: ReviewSourceValue;
	reviewed_at: string;
}

/** A Term's FSRS card (ts-fsrs field names); dates are ISO strings. */
export interface ScheduleTable {
	term_id: number;
	due: string;
	stability: number;
	difficulty: number;
	state: number;
	reps: number;
	lapses: number;
	scheduled_days: number;
	learning_steps: number;
	last_review: string | null;
}

export interface TermTable {
	id: Generated<number>;
	language_id: number;
	/** The Term as you first saved it, for display. */
	text: string;
	/** The Normalised form; unique per Language. */
	normalised: string;
	status: StatusValue;
	/** Optional reading aid, e.g. pinyin; '' when there is none. */
	pronunciation: Generated<string>;
	/** The Term this one is a form of, in the same Language. */
	parent_id: number | null;
	/** 1 when this Term shares its Parent's Status. */
	follows_parent: Generated<number>;
	created_at: string;
	/** The Tutor's assessment (Learning 1–4 or Known); null until it has asked about the Term. */
	tutor_level: StatusValue | null;
	/** Transfer from Your languages, set by the Tutor; null until judged. */
	transfer_form: TransferValue | null;
	transfer_concept: TransferValue | null;
	transfer_reason: string | null;
	/** The Origin's note and Source; both null while it has no Origin. */
	origin_note: string | null;
	origin_source: OriginSourceValue | null;
}

export type OriginKindValue = 'loanword' | 'inherited' | 'derived' | 'calque' | 'cognate';
export type OriginSourceValue = 'you' | 'wiktionary' | 'tutor';

/** One link of a Term's Origin, in order. */
export interface OriginLinkTable {
	id: Generated<number>;
	term_id: number;
	/** 1-based order within the Term's Origin. */
	position: number;
	kind: OriginKindValue;
	/** The language named in words, e.g. 'Ottoman Turkish'. */
	language: string;
	/** The word in that language; '' if not known. */
	word: string;
}

export type TransferValue = 'easy' | 'medium' | 'hard';

/** A language you already know, which Transfer and the Tutor's bridges are measured against. */
export interface YourLanguageTable {
	name: string;
	level: 'native' | 'fluent' | 'some';
	added_at: string;
}

export type SourceValue = 'you' | 'wiktionary' | 'tutor' | 'azure' | 'mymemory';

export interface TranslationTable {
	id: Generated<number>;
	term_id: number;
	/** 1-based order within the Term's Translations. */
	position: number;
	text: string;
	source: SourceValue;
}

export type DictionaryDisplay = 'embedded' | 'popup';

export interface DictionaryTable {
	id: Generated<number>;
	language_id: number;
	/** 1-based order of the Language's Dictionaries. */
	position: number;
	name: string;
	/** Address with a `[TERM]` placeholder. */
	url: string;
	/** Shown in a tab next to the Term form, or opened in a popup window for sites that refuse embedding. */
	display: DictionaryDisplay;
}

/** A Book's distinct Words, by Normalised form. */
export interface BookWordTable {
	book_id: number;
	normalised: string;
}

/** A subject you like reading about, in English. */
export interface TopicTable {
	id: Generated<number>;
	text: string;
}

/** A news feed (RSS, RDF or Atom) that Suggestions can come from. */
export interface FeedTable {
	id: Generated<number>;
	language_id: number;
	name: string;
	url: string;
}

export interface Database {
	language: LanguageTable;
	book: BookTable;
	page: PageTable;
	sentence: SentenceTable;
	term: TermTable;
	status_change: StatusChangeTable;
	translation: TranslationTable;
	origin_link: OriginLinkTable;
	review: ReviewTable;
	frequency: FrequencyTable;
	your_language: YourLanguageTable;
	schedule: ScheduleTable;
	dictionary: DictionaryTable;
	book_word: BookWordTable;
	topic: TopicTable;
	feed: FeedTable;
	tutor_question: TutorQuestionTable;
}

/** The Tutor's question in the reading screen; one per Book, replaced by the next. */
export interface TutorQuestionTable {
	book_id: number;
	feedback: string | null;
	/** JSON: Glosses for the chunk, each a Word or phrase and its short meaning; null if none. */
	glosses: string | null;
	/** JSON: the questions, each a prompt with optional options. */
	questions: string;
	asked_at: string;
	/** JSON: the learner's answers, or their own question instead; null until they answer. */
	answer: string | null;
	answered_at: string | null;
	/** When the learner dismissed it; it no longer shows. */
	dismissed_at: string | null;
}
