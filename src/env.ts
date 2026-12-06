import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	DATABASE_PATH: {
		description: 'Path to the SQLite file.',
		schema: (value) => value || 'data/reader.db'
	},
	AZURE_TRANSLATOR_KEY: {
		description: "An Azure Translator resource's key, for the Azure Dictionary; without one its tab says how to set it up.",
		schema: (value) => value ?? ''
	},
	AZURE_TRANSLATOR_REGION: {
		description: "The Azure Translator resource's region, e.g. northeurope.",
		schema: (value) => value ?? ''
	},
	MYMEMORY_EMAIL: {
		description: 'An email MyMemory can reach you at, which raises its free allowance from about 5,000 characters a day to about 50,000. Optional.',
		schema: (value) => value ?? ''
	}
});
