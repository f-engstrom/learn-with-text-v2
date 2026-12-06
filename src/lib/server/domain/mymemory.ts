import type { Language } from './languages';
import { recentAnswers } from './recent-answers';

/** MyMemory's English translations of a Term, the most likely first. */
export interface MyMemoryResult {
	translations: string[];
}

/** One answer of MyMemory's: a machine translation, or a human one from its translation memory. */
interface RawMatch {
	segment: string;
	translation: string;
	/** 0–100, as a number or a string; 0 for an unreviewed public corpus. */
	quality?: number | string;
}

/** The `get` API's shape. Its own status is in the body: a refusal still answers HTTP 200. */
export interface RawAnswer {
	responseStatus: number | string;
	responseDetails?: string;
	quotaFinished?: boolean | null;
	matches?: RawMatch[] | string;
}

/** The MyMemory seam: the real one calls the API, tests use a fake. */
export interface MyMemorySource {
	translate(from: string, text: string): Promise<RawAnswer>;
}

/** MyMemory's free allowance for the day is used up; it comes back at midnight. */
export class DailyLimitReached extends Error {
	constructor() {
		super("MyMemory's free translations for today are used up");
	}
}

/** MyMemory's codes where they differ from the Language's. */
const codes: Record<string, string> = { zh: 'zh-CN' };

/** Why MyMemory didn't answer, if it didn't. */
function refusal(answer: RawAnswer): Error | undefined {
	const status = Number(answer.responseStatus);
	if (answer.quotaFinished || status === 429) return new DailyLimitReached();
	if (status !== 200) return new Error(`MyMemory refused: ${answer.responseDetails || status}`);
}

/** Text as compared with what MyMemory matched: letters and digits only, lowercased. */
const comparable = (text: string) =>
	text
		.toLocaleLowerCase()
		.replace(/[^\p{L}\p{N}]+/gu, ' ')
		.trim();

/**
 * MyMemory's English translations of a Term as written. Its memory also answers with sentences that
 * only contain the text (a quote, a title), so only answers to the text itself are kept, and none from
 * an unreviewed corpus (quality 0). Throws `DailyLimitReached` once the day's allowance is used up.
 */
export async function lookUp(
	source: MyMemorySource,
	language: Pick<Language, 'code'>,
	term: { normalised: string; text: string }
): Promise<MyMemoryResult | undefined> {
	const text = term.text.trim() || term.normalised;
	if (text === '') return undefined;
	const answer = await source.translate(codes[language.code] ?? language.code, text);
	const refused = refusal(answer);
	if (refused) throw refused;
	const wanted = comparable(text);
	const translations: string[] = [];
	for (const match of Array.isArray(answer.matches) ? answer.matches : []) {
		const translation = match.translation?.trim() ?? '';
		if (comparable(match.segment ?? '') !== wanted || Number(match.quality ?? 1) <= 0 || translation === '') continue;
		if (!translations.some((t) => t.toLocaleLowerCase() === translation.toLocaleLowerCase())) translations.push(translation);
	}
	return translations.length > 0 ? { translations } : undefined;
}

/**
 * Calls MyMemory's free API, keeping recent answers in memory. With an email it allows about 50,000
 * characters a day instead of about 5,000; nothing else is needed.
 */
export function myMemoryFromWeb(email = '', fetchFn: typeof fetch = fetch, cacheSize = 500): MyMemorySource {
	const cached = recentAnswers(cacheSize);
	return {
		translate: (from, text) =>
			cached(`${from}:${text}`, async () => {
				const params = new URLSearchParams({ q: text, langpair: `${from}|en` });
				if (email) params.set('de', email);
				const response = await fetchFn(`https://api.mymemory.translated.net/get?${params}`);
				if (response.status === 429) throw new DailyLimitReached();
				if (!response.ok) throw new Error(`MyMemory answered ${response.status}`);
				const answer = (await response.json()) as RawAnswer;
				// A refusal isn't kept, so the next lookup asks again.
				const refused = refusal(answer);
				if (refused) throw refused;
				return answer;
			})
	};
}
