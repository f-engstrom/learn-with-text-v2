<script module lang="ts">
	import preview from '../../.storybook/preview';
	import { fixtures } from '#fixtures';
	import Screen from '#stories/Screen.svelte';
	import { at } from '#stories/at.ts';
	import Page from './+page.svelte';

	const { routes, emptyRoutes } = fixtures;
	const { Story } = preview.meta({
		title: 'Screens/Books',
		component: Screen,
		args: { screen: Page, data: routes.home },
		beforeEach: at('/'),
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Books in several Languages" />
<Story name="No Books yet" args={{ data: emptyRoutes.home }} />
