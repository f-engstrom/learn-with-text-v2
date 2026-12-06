<!--
	A Word Wiktionary only calls a form of another, in the Dictionary panel: which forms it is ("genitive
	singular · nominative/accusative plural of спецо́вка"), a button that takes that word as the Parent,
	and that word's own meanings, each one to add as a Translation.
-->
<script lang="ts">
	import type { Language } from '#lib/server/domain/languages.ts';
	import type { FormOf } from '#lib/server/domain/wiktionary.ts';
	import Meanings from './Meanings.svelte';
	import Offer from './Offer.svelte';

	interface Props {
		form: FormOf;
		language: Language;
		/** The word is already the Term's Parent. */
		isParent: boolean;
		/** Takes the word as the Parent; no button without it. */
		onuseparent?: (parent: string) => void;
		/** The Term's current Translations, so a meaning already added shows as such. */
		translations: string[];
		onadd: (meaning: string) => void;
	}

	let { form, language, isParent, onuseparent, translations, onadd }: Props = $props();
	let dir: 'rtl' | 'ltr' = $derived(language.rightToLeft ? 'rtl' : 'ltr');
</script>

<div class="form-of">
	<p class="forms">
		{form.forms.length > 0 ? form.forms.join(' · ') : 'A form'} of <strong lang={language.code} {dir}>{form.written}</strong>
	</p>
	{#if onuseparent}
		<Offer label="Use as Parent" takenLabel="The Parent" taken={isParent} onclick={() => onuseparent(form.parent)} />
	{/if}
	{#each form.entries as entry, i (i)}
		<p class="part"><span lang={language.code} {dir}>{form.written}</span> · {entry.partOfSpeech}</p>
		<Meanings meanings={entry.definitions} {translations} {onadd} />
	{/each}
</div>

<style>
	.form-of {
		display: grid;
		gap: 0.2rem;
		padding-inline: 0.4rem;
	}
	.forms,
	.part {
		margin: 0;
	}
	.part {
		margin-top: 0.25rem;
		font-size: 0.85rem;
		color: var(--muted);
	}
</style>
