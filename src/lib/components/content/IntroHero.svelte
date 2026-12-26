<script lang="ts">
	import { Actions, HeroSection, RichTextContent } from '@page-sections/svelte';
	import type { ContentSection } from '#lib/api/content.js';

	let { section }: { section: Extract<ContentSection, { type: 'hero' }> } = $props();
</script>

{#if section.lead}
	<HeroSection section={{ ...section, actions: undefined }}>
		<div class="introduction">
			<RichTextContent content={section.lead} />
		</div>
		<Actions actions={section.actions} />
	</HeroSection>
{:else}
	<HeroSection {section} />
{/if}

<style>
	.introduction {
		margin: 0.75rem 0 0;
		max-width: 64ch;
		color: var(--ps-body);
		line-height: 1.65;
	}
	.introduction :global(p) {
		margin: 0.75rem 0 0;
	}
	.introduction :global(a) {
		text-decoration: underline;
		text-underline-offset: 0.16em;
	}
</style>
