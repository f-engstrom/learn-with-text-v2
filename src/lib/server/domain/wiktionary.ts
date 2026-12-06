import { languageName, readEtymologies, type OriginSuggestion } from './etymology';
import type { Language } from './languages';
import { recentAnswers } from './recent-answers';

/** One part of speech of a Wiktionary entry, with its definitions as plain text. */
interface WiktionaryEntry {
	partOfSpeech: string;
	definitions: string[];
	/** The words this one is a form of ("inflection of спецовка"), each a Parent to offer. */
	formOf?: FormOf[];
}

/** A "form of" definition: the word it is a form of, which forms, and that word's own meanings. */
export interface FormOf {
	/** The page it links to, e.g. спецовка: the Parent to offer. */
	parent: string;
	/** As Wiktionary writes it, with stress marks: спецо́вка. */
	written: string;
	/** Which forms this is, e.g. "genitive singular"; empty when the page doesn't say. */
	forms: string[];
	/** The Parent's own definitions in the Language, when its page has any. */
	entries: WiktionaryEntry[];
}

export interface WiktionaryResult {
	/** The page the definitions came from, e.g. 喜歡 for 喜欢. */
	title: string;
	entries: WiktionaryEntry[];
	/** The page's Etymology sections as Origins to offer, when it has any. */
	etymologies?: OriginSuggestion[];
}

/** The definition API's shape: entries per Wiktionary language code. */
export type RawDefinitions = Record<string, { partOfSpeech: string; definitions: { definition: string }[] }[]>;

/** The Wiktionary seam: the real one fetches from en.wiktionary.org, tests use a fake. */
export interface WiktionarySource {
	/** The page's definitions, or undefined if there is no such page. */
	definitions(title: string): Promise<RawDefinitions | undefined>;
	/** The page's wikitext, or undefined if there is no such page. */
	wikitext(title: string): Promise<string | undefined>;
}

/** The Wiktionary language sections for each Language (Bosnian is under Serbo-Croatian). */
const sections: Record<string, string> = { bs: 'sh', fa: 'fa', ru: 'ru', zh: 'zh' };

/**
 * English Wiktionary's definitions of a Term in its Language. Tries the Normalised form, then the
 * text as written (for names); a simplified Chinese page that only points to its traditional form
 * (`{{zh-see|喜歡}}`) is followed there. A definition that only says which form of another word this
 * is ("inflection of спецо́вка: genitive singular") becomes a Parent to offer, with that word's own
 * definitions. The page's Etymology sections come along as Origins to offer.
 */
export async function lookUp(
	source: WiktionarySource,
	language: Pick<Language, 'code'>,
	term: { normalised: string; text: string }
): Promise<WiktionaryResult | undefined> {
	const section = sections[language.code] ?? language.code;
	const titles = [...new Set([term.normalised, term.text.trim()])].filter((t) => t !== '');
	const withEtymologies = async (result: WiktionaryResult): Promise<WiktionaryResult> => {
		// The definitions are worth showing even when the wikitext can't be read.
		const wikitext = await source.wikitext(result.title).catch(() => undefined);
		const etymologies = wikitext ? readEtymologies(wikitext, languageName(section)) : [];
		return etymologies.length > 0 ? { ...result, etymologies } : result;
	};
	/** The Parent's meanings, those of the same part of speech when it has any (стали, a Verb: стать's, not its Noun's). */
	const parentEntries = async (parent: string, partOfSpeech: string) => {
		// The meanings are what's followed; a form of a form isn't followed further, and a failure only leaves them out.
		const entries = toEntries((await source.definitions(parent).catch(() => undefined))?.[section]).flatMap(({ formOf: _, ...entry }) =>
			entry.definitions.length > 0 ? [entry] : []
		);
		const same = entries.filter((e) => e.partOfSpeech === partOfSpeech);
		return same.length > 0 ? same : entries;
	};
	const withParents = async (entries: WiktionaryEntry[]) =>
		Promise.all(
			entries.map(async (entry) =>
				entry.formOf
					? {
							...entry,
							formOf: await Promise.all(entry.formOf.map(async (f) => ({ ...f, entries: await parentEntries(f.parent, entry.partOfSpeech) })))
						}
					: entry
			)
		);
	for (const title of titles) {
		const entries = toEntries((await source.definitions(title))?.[section]);
		if (entries.length > 0) return withEtymologies({ title, entries: await withParents(entries) });
		if (language.code === 'zh') {
			const target = (await source.wikitext(title))?.match(/\{\{zh-see\|([^|}]+)/)?.[1]?.trim();
			const followed = target ? toEntries((await source.definitions(target))?.[section]) : [];
			if (target && followed.length > 0) return withEtymologies({ title: target, entries: await withParents(followed) });
		}
	}
	return undefined;
}

function toEntries(raw: RawDefinitions[string] | undefined): WiktionaryEntry[] {
	return (raw ?? []).flatMap((e) => {
		const formOf = e.definitions.map((d) => readFormOf(d.definition)).filter((f) => f !== undefined);
		const definitions = e.definitions
			// The forms of an "inflection of" come again on their own, as definitions that link nowhere.
			.filter((d) => !d.definition.includes('form-of-definition'))
			.map((d) => plainText(d.definition));
		// Senses can read the same once their markup is gone (мышь: "mouse" the animal and the device).
		const entry: WiktionaryEntry = { partOfSpeech: e.partOfSpeech, definitions: [...new Set(definitions)].filter((d) => d !== '') };
		if (formOf.length > 0) entry.formOf = formOf;
		return entry.definitions.length > 0 || entry.formOf ? [entry] : [];
	});
}

/**
 * A "form of" definition read from its HTML: "past active perfective participle of привы́кнуть", or
 * "inflection of спецо́вка:" with its forms listed beneath. Undefined for any other definition.
 */
function readFormOf(html: string): FormOf | undefined {
	const start = html.indexOf('<span class="form-of-definition-link"');
	if (!html.includes('form-of-definition') || start < 0) return undefined;
	const link = html.slice(start).match(/<a [^>]*title="([^"]+)"[^>]*>(.*?)<\/a>/);
	if (!link) return undefined;
	const parent = plainText(link[1]).replace(/#.*/, '');
	const before = plainText(html.slice(0, start)).replace(/\s*\bof$/, '');
	const listed = [...html.matchAll(/<li>(.*?)<\/li>/gs)].map((m) => plainText(m[1])).filter((f) => f !== '');
	const forms = listed.length > 0 ? listed : before && before !== 'inflection' ? [before] : [];
	// The Parent's meanings are looked up once the whole page is read.
	return { parent, written: plainText(link[2]) || parent, forms, entries: [] };
}

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** A definition's HTML as plain text: tags (and any inline style sheet) removed, entities decoded, spacing tidied. */
export function plainText(html: string): string {
	return html
		.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
		.replace(/<[^>]*>/g, '')
		.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name: string) => {
			if (name.startsWith('#x') || name.startsWith('#X')) return String.fromCodePoint(parseInt(name.slice(2), 16));
			if (name.startsWith('#')) return String.fromCodePoint(Number(name.slice(1)));
			return entities[name.toLowerCase()] ?? match;
		})
		.replace(/\s+/g, ' ')
		.replace(/\(\s+/g, '(')
		.replace(/\s+([),;.:])/g, '$1')
		.trim();
}

const USER_AGENT = 'Reader/0.1 (personal language-learning app; Wiktionary panel)';

/** Fetches from English Wiktionary, keeping recent answers in memory. */
export function wiktionaryFromWeb(fetchFn: typeof fetch = fetch, cacheSize = 500): WiktionarySource {
	const cached = recentAnswers(cacheSize);
	const get = async (url: string) => {
		const response = await fetchFn(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } });
		if (response.status === 404) return undefined;
		if (!response.ok) throw new Error(`Wiktionary answered ${response.status}`);
		return response.json();
	};
	const page = (title: string) => encodeURIComponent(title.replaceAll(' ', '_'));
	return {
		definitions: (title) =>
			cached(`d:${title}`, () => get(`https://en.wiktionary.org/api/rest_v1/page/definition/${page(title)}`)),
		wikitext: (title) =>
			cached(`w:${title}`, async () => {
				const body = await get(
					`https://en.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&prop=wikitext&page=${page(title)}`
				);
				return body?.parse?.wikitext as string | undefined;
			})
	};
}
