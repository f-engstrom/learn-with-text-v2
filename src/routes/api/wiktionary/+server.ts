import { dictionaryLookup } from '#lib/server/dictionary-lookup.ts';
import { lookUp, wiktionaryFromWeb } from '#lib/server/domain/wiktionary.ts';
import type { RequestHandler } from './$types';

const wiktionary = wiktionaryFromWeb();

/** English Wiktionary's definitions for a Word or phrase: `?language=<id>&key=<Normalised form>&text=<as written>`. */
export const GET: RequestHandler = ({ url }) => dictionaryLookup(url, 'Wiktionary', (language, term) => lookUp(wiktionary, language, term));
