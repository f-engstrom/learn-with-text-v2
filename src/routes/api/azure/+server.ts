import { AZURE_TRANSLATOR_KEY, AZURE_TRANSLATOR_REGION } from '$app/env/private';
import { error } from '@sveltejs/kit';
import { dictionaryLookup } from '#lib/server/dictionary-lookup.ts';
import { azureFromWeb, lookUp } from '#lib/server/domain/azure.ts';
import type { RequestHandler } from './$types';

const azure = AZURE_TRANSLATOR_KEY ? azureFromWeb(AZURE_TRANSLATOR_KEY, AZURE_TRANSLATOR_REGION) : undefined;

/** Azure Translator's English translations of a Word or phrase: `?language=<id>&key=<Normalised form>&text=<as written>`. */
export const GET: RequestHandler = ({ url }) => {
	if (!azure) error(503, 'Azure Translator is not set up');
	return dictionaryLookup(url, 'Azure Translator', (language, term) => lookUp(azure, language, term));
};
