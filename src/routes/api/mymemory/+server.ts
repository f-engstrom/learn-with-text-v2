import { MYMEMORY_EMAIL } from '$app/env/private';
import { error } from '@sveltejs/kit';
import { dictionaryLookup } from '#lib/server/dictionary-lookup.ts';
import { DailyLimitReached, lookUp, myMemoryFromWeb } from '#lib/server/domain/mymemory.ts';
import type { RequestHandler } from './$types';

const myMemory = myMemoryFromWeb(MYMEMORY_EMAIL);

/** MyMemory's English translations of a Word or phrase: `?language=<id>&key=<Normalised form>&text=<as written>`. 429 once the day's free allowance is used up. */
export const GET: RequestHandler = ({ url }) =>
	dictionaryLookup(url, 'MyMemory', async (language, term) => {
		try {
			return await lookUp(myMemory, language, term);
		} catch (e) {
			if (e instanceof DailyLimitReached) error(429, e.message);
			throw e;
		}
	});
