<script module lang="ts">
	import preview from '../../../.storybook/preview';
	import { fixtures } from '#fixtures';
	import Screen from '#stories/Screen.svelte';
	import { at } from '#stories/at.ts';
	import Page from './+page.svelte';

	const { routes, emptyRoutes } = fixtures;
	const { Story } = preview.meta({
		title: 'Screens/Progress',
		component: Screen,
		args: { screen: Page, data: routes.progress },
		beforeEach: at('/progress'),
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Some weeks in, a Milestone passed" />
<Story name="Nothing read yet" args={{ data: emptyRoutes.progress }} />
