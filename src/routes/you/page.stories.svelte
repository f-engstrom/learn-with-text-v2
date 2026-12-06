<script module lang="ts">
	import preview from '../../../.storybook/preview';
	import { fixtures } from '#fixtures';
	import Screen from '#stories/Screen.svelte';
	import { at } from '#stories/at.ts';
	import Page from './+page.svelte';

	const { routes, emptyRoutes } = fixtures;
	const { Story } = preview.meta({
		title: 'Screens/You',
		component: Screen,
		args: { screen: Page, data: routes.you },
		beforeEach: at('/you'),
		parameters: { layout: 'fullscreen' }
	});
</script>

<Story name="Your languages" />
<Story name="None yet" args={{ data: emptyRoutes.you }} />
<Story name="Refused" args={{ form: { message: "A level is native, fluent or some." } }} />
