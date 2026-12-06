<script module lang="ts">
	import preview from '../../../../../../.storybook/preview';
	import { expect, fn } from 'storybook/test';
	import Column from '#stories/Column.svelte';
	import Offer from './Offer.svelte';

	const { Story } = preview.meta({
		title: 'Components/Reading/Offer',
		component: Offer,
		// As wide as the column beside the text.
		decorators: [() => ({ Component: Column })],
		args: { label: 'Use as Parent', takenLabel: 'The Parent', taken: false, onclick: fn() }
	});
</script>

<Story
	name="To take"
	play={async ({ args, canvas, userEvent }) => {
		await userEvent.click(canvas.getByRole('button', { name: '+ Use as Parent' }));
		await expect(args.onclick).toHaveBeenCalled();
	}}
/>
<Story
	name="Taken"
	args={{ taken: true }}
	play={async ({ canvas }) => {
		await expect(canvas.getByRole('button', { name: '✓ The Parent' })).toBeDisabled();
	}}
/>
<!-- A meaning in a list: as wide as the column, its label the same once added. -->
<Story name="Wide, a meaning" args={{ label: 'steel', takenLabel: undefined, wide: true, title: 'Add as a Translation' }} />
