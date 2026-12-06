<script module lang="ts">
	import preview from '../../../../../../.storybook/preview';
	import { expect, fn } from 'storybook/test';
	import { fixtures } from '#fixtures';
	import Column from '#stories/Column.svelte';
	import FormOf from './FormOf.svelte';

	const form = {
		parent: 'спецовка',
		written: 'спецо́вка',
		forms: ['genitive singular', 'nominative/accusative plural'],
		entries: [{ partOfSpeech: 'Noun', definitions: ['production-work clothing (jacket, overalls, smock)'] }]
	};

	const { Story } = preview.meta({
		title: 'Components/Reading/Form of',
		component: FormOf,
		// As wide as the column beside the text.
		decorators: [() => ({ Component: Column })],
		args: { form, language: fixtures.reading.mixed.language, isParent: false, onuseparent: fn(), translations: [], onadd: fn() }
	});
</script>

<Story
	name="Its word to take as the Parent"
	play={async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: '+ Use as Parent' }));
		await expect(args.onuseparent).toHaveBeenCalledWith('спецовка');
		await userEvent.click(canvas.getByRole('button', { name: '+ production-work clothing (jacket, overalls, smock)' }));
		await expect(args.onadd).toHaveBeenCalledWith('production-work clothing (jacket, overalls, smock)');
	}}
/>
<Story name="Its word already the Parent" args={{ isParent: true }} />
<!-- Wiktionary didn't say which forms, and the word's own page couldn't be read. -->
<Story name="No forms, no meanings" args={{ form: { ...form, forms: [], entries: [] } }} />
