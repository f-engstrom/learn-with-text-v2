<!--
	A built-in Dictionary's suggestions, in the Dictionary panel when Wiktionary (definitions), MyMemory
	(machine and human translations) or Azure (Azure Translator) is open. It looks the selected Word or phrase up, then shows "Looking up…", why it
	failed, that there's nothing, or its entries, each meaning a button that adds it as a Translation from
	that Source. A Word Wiktionary only calls a form of another ("inflection of спецо́вка") shows which
	forms, that word's own meanings to add, and a button that takes it as the Parent.
-->
<script lang="ts">
	import type { AzureResult } from '#lib/server/domain/azure.ts';
	import type { MyMemoryResult } from '#lib/server/domain/mymemory.ts';
	import type { Language } from '#lib/server/domain/languages.ts';
	import type { OriginSuggestion } from '#lib/server/domain/etymology.ts';
	import type { Origin as OriginView } from '#lib/server/domain/terms.ts';
	import type { FormOf, WiktionaryResult } from '#lib/server/domain/wiktionary.ts';
	import Origin from '#lib/components/Origin.svelte';
	import FormOfWord from './FormOf.svelte';
	import Meanings from './Meanings.svelte';
	import Offer from './Offer.svelte';
	import { normalise } from '#lib/normalise.ts';
	import { tick } from 'svelte';

	interface Props {
		/** Which Dictionary it asks, and the Source its Translations get. */
		source: 'wiktionary' | 'mymemory' | 'azure';
		language: Language;
		/** The selected Word or phrase: its Normalised form and its text as written. */
		termKey: string;
		text: string;
		/** The Term's current Translations, so a meaning already added shows as such. */
		translations: string[];
		/** Whether Wiktionary's entry links to its page; not when the page shows beneath. */
		linked?: boolean;
		onadd: (meaning: string) => void;
		/** The Term's own Origin, so the one in use shows as such. */
		origin?: OriginView;
		/** The names of Your languages, marked in an Origin. */
		yourLanguages?: string[];
		/** Takes one of Wiktionary's Etymologies as the Origin; none where the Origin isn't the Term's own. */
		onuseorigin?: (origin: OriginSuggestion) => void;
		/** The Term's Parent as written, so the one in use shows as such. */
		parent?: string;
		/** Takes the word Wiktionary says this is a form of as the Parent. */
		onuseparent?: (parent: string) => void;
		/** Its answer is on screen: its meanings, or that there are none. */
		onshown?: () => void;
	}

	let { source, language, termKey, text, translations, linked = true, onadd, origin, yourLanguages = [], onuseorigin, parent, onuseparent, onshown }: Props = $props();

	/** One part of speech and its meanings, each a possible Translation. */
	type Entry = { partOfSpeech?: string; meanings: string[]; formOf?: FormOf[] };
	type Result =
		| { source: 'wiktionary'; answer: WiktionaryResult }
		| { source: 'mymemory'; answer: MyMemoryResult }
		| { source: 'azure'; answer: AzureResult };

	/** Each Dictionary's name, as the panel says it. */
	const names = { wiktionary: 'Wiktionary', mymemory: 'MyMemory', azure: 'Azure Translator' };

	let result = $state<Result | null | undefined>();
	let failed = $state<string | undefined>();
	let dir: 'rtl' | 'ltr' = $derived(language.rightToLeft ? 'rtl' : 'ltr');
	/** Wiktionary's Etymologies, each an Origin to use. */
	let etymologies = $derived(result?.source === 'wiktionary' ? (result.answer.etymologies ?? []) : []);
	const inUse = (e: OriginSuggestion) =>
		!!origin && JSON.stringify([origin.links, origin.note ?? '']) === JSON.stringify([e.links, e.note ?? '']);

	let entries: Entry[] | null | undefined = $derived(result && toEntries(result));

	function toEntries(result: Result): Entry[] {
		if (result.source === 'wiktionary') return result.answer.entries.map((e) => ({ partOfSpeech: e.partOfSpeech, meanings: e.definitions, formOf: e.formOf }));
		if (result.source === 'mymemory') return [{ meanings: result.answer.translations }];
		return result.answer.entries.map((e) => ({ partOfSpeech: e.partOfSpeech || undefined, meanings: e.translations }));
	}

	/** What a Dictionary's own refusals mean, by its name and the status it answers with. */
	const refusals: Record<string, string> = {
		'azure 503': 'Azure Translator isn’t set up.',
		'mymemory 429': 'MyMemory’s free translations for today are used up; try again tomorrow.'
	};

	/** Why a lookup failed, in the panel's words. */
	const failure = (status: number) => refusals[`${source} ${status}`] ?? `Couldn’t reach ${names[source]}.`;

	$effect(() => {
		const asked = source;
		const params = new URLSearchParams({ language: String(language.id), key: termKey, text });
		const controller = new AbortController();
		result = undefined;
		failed = undefined;
		fetch(`/api/${asked}?${params}`, { signal: controller.signal })
			.then(async (response) => {
				if (!response.ok) throw failure(response.status);
				const answer = await response.json();
				result = answer === null ? null : ({ source: asked, answer } as Result);
				tick().then(() => onshown?.());
			})
			.catch((e) => {
				// A failure of its own is its message; anything else is a lookup that never got through.
				if (!controller.signal.aborted) failed = typeof e === 'string' ? e : failure(0);
			});
		return () => controller.abort();
	});

	const isParent = (form: FormOf) => !!parent && normalise(parent, language) === normalise(form.parent, language);</script>

<section class="suggestions" aria-label={names[source]}>
	{#if result?.source === 'wiktionary' && linked}
		<p class="about">
			<a href="https://en.wiktionary.org/wiki/{encodeURIComponent(result.answer.title.replaceAll(' ', '_'))}" target="_blank" rel="noreferrer"
				><span lang={language.code} {dir}>{result.answer.title}</span> on Wiktionary ↗</a
			>
		</p>
	{:else if result?.source === 'azure' && result.answer.kind === 'translation'}
		<p class="about">Machine translation</p>
	{/if}
	{#if failed}
		<p class="note">{failed}</p>
	{:else if entries === undefined}
		<p class="note">Looking up…</p>
	{:else if entries === null}
		<p class="note">{source === 'wiktionary' ? `No ${language.name} entry.` : 'No translation.'}</p>
	{:else}
		{#each entries as entry, i (i)}
			{#if entry.partOfSpeech}<p class="part">{entry.partOfSpeech}</p>{/if}
			{#each entry.formOf ?? [] as form, j (j)}
				<FormOfWord {form} {language} isParent={isParent(form)} {onuseparent} {translations} {onadd} />
			{/each}
			{#if entry.meanings.length > 0}<Meanings meanings={entry.meanings} {translations} {onadd} />{/if}
		{/each}
		{#each etymologies as etymology, i (i)}
			<div class="etymology">
				<p class="part">{etymologies.length > 1 ? etymology.heading : 'Origin'}</p>
				<Origin origin={{ ...etymology, source: 'wiktionary' }} {yourLanguages} sourced={false} />
				{#if onuseorigin}
					<Offer label="Use as Origin" takenLabel="The Origin" taken={inUse(etymology)} onclick={() => onuseorigin(etymology)} />
				{/if}
			</div>
		{/each}
	{/if}
</section>

<style>
	.suggestions {
		display: grid;
		gap: 0.25rem;
	}
	.about,
	.note {
		margin: 0;
	}
	.about {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.part {
		margin: 0.25rem 0 0;
		font-size: 0.85rem;
		font-variant: small-caps;
		color: var(--muted);
	}
	.etymology {
		display: grid;
		gap: 0.2rem;
		padding-inline: 0.4rem;
	}
	.etymology .part {
		margin-inline: -0.4rem;
	}
</style>
