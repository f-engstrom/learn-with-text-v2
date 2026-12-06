<script module lang="ts">
	import preview from '../../../../../../.storybook/preview';
	import { expect, fn } from 'storybook/test';
	import Column from '#stories/Column.svelte';
	import Meanings from './Meanings.svelte';

	const { Story } = preview.meta({
		title: 'Components/Reading/Meanings',
		component: Meanings,
		// As wide as the column beside the text.
		decorators: [() => ({ Component: Column })],
		args: { meanings: ['steel', 'a steel blade'], translations: [], onadd: fn() }
	});
</script>

<Story
	name="Each one to add"
	play={async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: '+ steel' }));
		await expect(args.onadd).toHaveBeenCalledWith('steel');
	}}
/>
<!-- Matched however it is capitalised. -->
<Story
	name="One already a Translation"
	args={{ translations: ['Steel'] }}
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('button', { name: '✓ steel' })).toBeDisabled();
	}}
/>
