<script module lang="ts">
	import preview from '../../../.storybook/preview';
	import { fixtures } from '#fixtures';
	import Screen from '#stories/Screen.svelte';
	import { at } from '#stories/at.ts';
	import Page from './+page.svelte';

	const { routes, emptyRoutes } = fixtures;
	const { Story } = preview.meta({
		title: 'Screens/Feeds',
		component: Screen,
		args: { screen: Page, data: routes.feeds },
		beforeEach: at('/feeds'),
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Feeds" />
<Story name="No Feeds" args={{ data: { ...routes.feeds, feeds: [] } }} />
<Story
	name="A Feed was refused"
	args={{ form: { message: "That address has no feed with items.", values: { languageId: 4, url: "https://example.org/", name: "" } } }}
/>
