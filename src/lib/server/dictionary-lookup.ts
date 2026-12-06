import { error, isHttpError, json } from '@sveltejs/kit';
import { database } from './database';
import { getLanguage, type Language } from './domain/languages';

type Term = { normalised: string; text: string };

/** The Term asked about: `key` is its Normalised form, `text` as written (the key when absent). */
function askedTerm(params: URLSearchParams): Term {
	const normalised = params.get('key') ?? '';
	return { normalised, text: params.get('text') ?? normalised };
}

/**
 * A built-in Dictionary's endpoint: reads `?language=<id>&key=<Normalised form>&text=<as written>`,
 * answers with what `lookUp` found (null for nothing), and with 502 when the Dictionary can't be
 * reached. A lookup may refuse with an HTTP error of its own, which goes out as it is.
 */
export async function dictionaryLookup(url: URL, name: string, lookUp: (language: Language, term: Term) => Promise<unknown>): Promise<Response> {
	const language = await getLanguage(database(), Number(url.searchParams.get('language')));
	if (!language) error(400, 'Unknown Language');
	const found = await lookUp(language, askedTerm(url.searchParams)).catch((e) => unreachable(name, e));
	return json(found ?? null);
}

function unreachable(name: string, e: unknown): never {
	if (isHttpError(e)) throw e;
	console.error(`${name} lookup failed`, e);
	error(502, `Couldn't reach ${name}`);
}
