<script module lang="ts">
	import preview from '../../../../../../.storybook/preview';
	import { expect, fn } from 'storybook/test';
	import type { WiktionaryResult } from '#lib/server/domain/wiktionary.ts';
	import { fixtures } from '#fixtures';
	import Column from '#stories/Column.svelte';
	import Suggestions from './Suggestions.svelte';

	const { Story } = preview.meta({
		title: 'Components/Reading/Suggestions',
		component: Suggestions,
		// As wide as the column beside the text.
		decorators: [() => ({ Component: Column })],
		args: { source: 'wiktionary', language: fixtures.reading.mixed.language, termKey: 'привыкший', text: 'привыкший', translations: [], onadd: fn(), onuseparent: fn() }
	});

	/** спецовки, which Wiktionary only calls an inflection of спецовка. */
	const inflection: WiktionaryResult = {
		title: 'спецовки',
		entries: [
			{
				partOfSpeech: 'Noun',
				definitions: [],
				formOf: [
					{
						parent: 'спецовка',
						written: 'спецо́вка',
						forms: ['genitive singular', 'nominative/accusative plural'],
						entries: [{ partOfSpeech: 'Noun', definitions: ['production-work clothing (jacket, overalls, smock)'] }]
					}
				]
			}
		]
	};
	const ofInflection = { termKey: 'спецовки', text: 'спецовки' };
	/** стали, a form of two words. */
	const twoParents: WiktionaryResult = {
		title: 'стали',
		entries: [
			{
				partOfSpeech: 'Verb',
				definitions: [],
				formOf: [{ parent: 'стать', written: 'стать', forms: ['plural past indicative'], entries: [{ partOfSpeech: 'Verb', definitions: ['to become, to get, to grow', 'to begin'] }] }]
			},
			{
				partOfSpeech: 'Noun',
				definitions: [],
				formOf: [{ parent: 'сталь', written: 'сталь', forms: ['genitive/dative/prepositional singular', 'nominative/accusative plural'], entries: [{ partOfSpeech: 'Noun', definitions: ['steel'] }] }]
			}
		]
	};
	const azure = { source: 'azure' as const };
	const myMemory = { source: 'mymemory' as const };
</script>

<Story name="Wiktionary: definitions" />
<Story name="Wiktionary: one already a Translation" args={{ translations: ['accustomed, used to'] }} />
<Story name="Wiktionary: looking up" parameters={{ server: { 'GET /api/wiktionary': { delay: 'never' } } }} />
<!-- A form of another word: which forms, that word's meanings to add, and the word to take as the Parent. -->
<Story
	name="Wiktionary: a form of another word"
	args={ofInflection}
	parameters={{ server: { 'GET /api/wiktionary': { body: inflection } } }}
	play={async ({ args, canvas, userEvent }) => {
		await userEvent.click(await canvas.findByRole('button', { name: '+ Use as Parent' }));
		await expect(args.onuseparent).toHaveBeenCalledWith('спецовка');
	}}
/>
<Story
	name="Wiktionary: its word already the Parent"
	args={{ ...ofInflection, parent: 'спецовка' }}
	parameters={{ server: { 'GET /api/wiktionary': { body: inflection } } }}
	play={async ({ canvas }) => {
		await expect(await canvas.findByRole('button', { name: '✓ The Parent' })).toBeDisabled();
	}}
/>
<Story name="Wiktionary: a form of two words" args={{ termKey: 'стали', text: 'стали' }} parameters={{ server: { 'GET /api/wiktionary': { body: twoParents } } }} />
<!-- The word's own page couldn't be read, or says nothing of which forms: the Parent is still offered. -->
<Story
	name="Wiktionary: a form, its word's meanings unread"
	args={ofInflection}
	parameters={{ server: { 'GET /api/wiktionary': { body: { ...inflection, entries: [{ ...inflection.entries[0], formOf: [{ ...inflection.entries[0].formOf![0], forms: [], entries: [] }] }] } } } }}
/>
<Story name="Wiktionary: no entry" parameters={{ server: { 'GET /api/wiktionary': { body: null } } }} />
<Story name="Wiktionary: no link, its page beneath" args={{ linked: false }} />
<Story name="Wiktionary: failed" parameters={{ server: { 'GET /api/wiktionary': { status: 502, body: { message: "Couldn't reach Wiktionary" } } } }} />

<!-- Machine translations and human ones from its memory, each to add. -->
<Story
	name="MyMemory: translations"
	args={myMemory}
	play={async ({ args, canvas, userEvent }) => {
		await userEvent.click(await canvas.findByRole('button', { name: '+ used to' }));
		await expect(args.onadd).toHaveBeenCalledWith('used to');
	}}
/>
<Story name="MyMemory: one already a Translation" args={{ ...myMemory, translations: ['Accustomed'] }} />
<Story name="MyMemory: looking up" args={myMemory} parameters={{ server: { 'GET /api/mymemory': { delay: 'never' } } }} />
<Story name="MyMemory: nothing found" args={myMemory} parameters={{ server: { 'GET /api/mymemory': { body: null } } }} />
<Story name="MyMemory: today's allowance used up" args={myMemory} parameters={{ server: { 'GET /api/mymemory': { status: 429 } } }} />
<Story name="MyMemory: failed" args={myMemory} parameters={{ server: { 'GET /api/mymemory': { status: 502 } } }} />

<Story name="Azure: dictionary entries" args={azure} />
<Story name="Azure: one already a Translation" args={{ ...azure, translations: ['accustomed'] }} />
<Story
	name="Azure: machine translation"
	args={{ ...azure, termKey: 'дама с собачкой', text: 'дама с собачкой' }}
	parameters={{ server: { 'GET /api/azure': { body: { kind: 'translation', entries: [{ partOfSpeech: '', translations: ['lady with a dog'] }] } } } }}
/>
<Story name="Azure: looking up" args={azure} parameters={{ server: { 'GET /api/azure': { delay: 'never' } } }} />
<Story name="Azure: nothing found" args={azure} parameters={{ server: { 'GET /api/azure': { body: null } } }} />
<Story name="Azure: not set up" args={azure} parameters={{ server: { 'GET /api/azure': { status: 503 } } }} />
<Story name="Azure: failed" args={azure} parameters={{ server: { 'GET /api/azure': { status: 502 } } }} />
