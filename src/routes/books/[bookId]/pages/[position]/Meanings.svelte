<!--
	A Dictionary's meanings in the Dictionary panel, each a button that adds it as a Translation; one the
	Term already has shows as added.
-->
<script lang="ts">
	import Offer from './Offer.svelte';

	interface Props {
		meanings: string[];
		/** The Term's current Translations, so a meaning already added shows as such. */
		translations: string[];
		onadd: (meaning: string) => void;
	}

	let { meanings, translations, onadd }: Props = $props();

	const added = (meaning: string) => translations.some((t) => t.toLocaleLowerCase() === meaning.toLocaleLowerCase());
</script>

<ol>
	{#each meanings as meaning, i (i)}
		<li>
			<Offer label={meaning} taken={added(meaning)} wide title="Add as a Translation" onclick={() => onadd(meaning)} />
		</li>
	{/each}
</ol>

<style>
	ol {
		display: grid;
		gap: 0.2rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
</style>
