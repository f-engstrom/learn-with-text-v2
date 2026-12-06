<script module lang="ts">
	import preview from '../../../../../../.storybook/preview';
	import { expect, fn } from 'storybook/test';
	import { fixtures } from '#fixtures';
	import Column from '#stories/Column.svelte';
	import { termFields } from '#lib/term-writes.ts';
	import TermPanel from './TermPanel.svelte';

	const { mixed, characters } = fixtures.reading;
	const statusOf = (terms: typeof mixed.terms) => (key: string) => terms[key]?.status ?? 'unknown';
	const of = (key: string, text = key) => ({ selected: { key, text, sentence: 0 }, term: mixed.terms[key], band: mixed.frequency[key] });
	const { Story } = preview.meta({
		title: 'Components/Reading/Term panel',
		component: TermPanel,
		// As wide as the column beside the text.
		decorators: [() => ({ Component: Column })],
		args: {
			language: mixed.language,
			...of('привыкший'),
			parts: undefined,
			statusOf: statusOf(mixed.terms),
			dictionaries: mixed.dictionaries,
			wiktionaryPage: mixed.wiktionaryPage,
			azureReady: true,
			yourLanguages: mixed.yourLanguages,
			dictionary: 'wiktionary',
			error: undefined,
			onclose: fn(),
			onwholeword: fn(),
			onpickcharacter: fn(),
			onstatus: fn(),
			onreview: fn(),
			onchoosedictionary: fn()
		}
	});
</script>

<Story name="A Learning Term, overdue" />
<Story name="An Unknown Word" args={of('блондинка')} />
<Story name="Frequency, Transfer and the Tutor's assessment" args={of('интересоваться')} />
<Story name="A suggested Status" args={of('появилось')} />
<Story name="An Origin from the Tutor, with cognates in Your languages" args={{ ...of('интересоваться'), dictionary: null }} />
<Story name="Its Parent's Origin" args={{ ...of('лицами'), dictionary: null }} />
<!-- Wiktionary calls the Word a form of another; taking that one as the Parent fills it in the Term form. -->
<Story
	name="Wiktionary's word taken as the Parent"
	play={async ({ canvas, userEvent }) => {
		// The form saves at once; what it sends is the Parent.
		const form = canvas.getByRole('textbox', { name: 'Parent' }).closest('form')!;
		const sent = new Promise<FormData>((resolve) => form.addEventListener('submit', () => resolve(new FormData(form)), { once: true }));
		await userEvent.click(await canvas.findByRole('button', { name: '+ Use as Parent' }));
		await expect((await sent).get(termFields.parent)).toBe('привыкнуть');
	}}
/>
<!-- On an Unknown Word it only fills the Parent in: the Word isn't made a Term until a Translation (or Save). -->
<Story
	name="Wiktionary's word as the Parent of an Unknown Word"
	args={of('блондинки')}
	parameters={{
		server: {
			'GET /api/wiktionary': {
				body: {
					title: 'блондинки',
					entries: [
						{
							partOfSpeech: 'Noun',
							definitions: [],
							formOf: [{ parent: 'блондинка', written: 'блонди́нка', forms: ['genitive singular'], entries: [{ partOfSpeech: 'Noun', definitions: ['blonde'] }] }]
						}
					]
				}
			}
		}
	}}
	play={async ({ canvas, userEvent }) => {
		const field = canvas.getByRole('textbox', { name: 'Parent' });
		let sent = false;
		field.closest('form')!.addEventListener('submit', () => (sent = true));
		await userEvent.click(await canvas.findByRole('button', { name: '+ Use as Parent' }));
		await expect(field).toHaveValue('блондинка');
		await expect(sent).toBe(false);
	}}
/>
<Story name="The Dictionary panel closed" args={{ dictionary: null }} />
<Story name="Refused" args={{ error: 'A Term cannot be its own Parent.' }} />
<Story
	name="Character parts, one picked"
	args={{
		language: characters.language,
		selected: { key: '学', text: '学', sentence: 3 },
		term: characters.terms['学'],
		band: characters.frequency['学'],
		parts: { word: { key: '学习', text: '学习' }, characters: ['学', '习'], picked: [0, 0] },
		statusOf: statusOf(characters.terms),
		dictionaries: characters.dictionaries,
		wiktionaryPage: characters.wiktionaryPage
	}}
/>
