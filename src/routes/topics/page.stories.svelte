<script module lang="ts">
	import preview from '../../../.storybook/preview';
	import { fixtures } from '#fixtures';
	import Screen from '#stories/Screen.svelte';
	import { at } from '#stories/at.ts';
	import Page from './+page.svelte';

	const { routes, emptyRoutes } = fixtures;
	const { Story } = preview.meta({
		title: 'Screens/Topics',
		component: Screen,
		args: { screen: Page, data: routes.topics },
		beforeEach: at('/topics'),
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Topics" />
<Story name="No Topics" args={{ data: emptyRoutes.topics }} />
<Story name="Refused" args={{ form: { message: "A Topic needs some text." } }} />
