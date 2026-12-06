<!--
	Something a Dictionary offers, in the Dictionary panel: a meaning to add as a Translation, or a word
	or Etymology to take as the Parent or Origin. Once the Term has it, it shows as taken and does nothing.
-->
<script lang="ts">
	interface Props {
		/** What it offers, e.g. "steel" or "Use as Parent"; marked + or ✓ by it. */
		label: string;
		/** What it says once taken, if not the same; e.g. "The Parent". */
		takenLabel?: string;
		/** The Term already has it. */
		taken: boolean;
		/** As wide as its column, as a meaning in a list is. */
		wide?: boolean;
		title?: string;
		onclick: () => void;
	}

	let { label, takenLabel = label, taken, wide = false, title, onclick }: Props = $props();
</script>

<button type="button" class:wide disabled={taken} {title} {onclick}>{taken ? `✓ ${takenLabel}` : `+ ${label}`}</button>

<style>
	button {
		justify-self: start;
		margin-inline: -0.4rem;
		padding: 0.2rem 0.4rem;
		border: 1px solid transparent;
		border-radius: 0.25rem;
		background: none;
		text-align: start;
		font: inherit;
		cursor: pointer;
	}
	.wide {
		width: 100%;
		margin-inline: 0;
	}
	button:hover:not(:disabled) {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	button:disabled {
		color: var(--ok);
		cursor: default;
	}
</style>
