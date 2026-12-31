<script lang="ts">
	import { MediaTextSection } from '@page-sections/svelte';
	import type { ContentSection } from '#lib/api/content.js';
	import { deskPrints } from '#lib/deskPrints.js';
	let { section }: { section: Extract<ContentSection, { type: 'mediaText' }> } = $props();
	const print = $derived(Object.values(deskPrints).find(({ target }) => target === section.id));
</script>

{#if print}
	<div style="display: contents" data-spatial-media-id={print.mediaId}>
		<MediaTextSection {section} />
	</div>
{:else}
	<MediaTextSection {section} />
{/if}
