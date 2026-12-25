<script lang="ts">
	import { HeroSection } from '@page-sections/svelte';
	import type { HeroSectionData } from '@page-sections/core';

	let { section }: { section: HeroSectionData } = $props();
	const hero = $derived({ ...section, introduction: undefined });
</script>

<svelte:head>
	{#if section.image}
		<link rel="preload" as="image" href={section.image.src} fetchpriority="high" />
	{/if}
</svelte:head>

<HeroSection section={hero}>
	{#each section.introduction?.split('\n\n') ?? [] as paragraph (paragraph)}
		<p>
			{#each paragraph.split('**') as run, index (index)}{#if index % 2}<strong>
						{run}
					</strong>{:else}{run}{/if}{/each}
		</p>
	{/each}
</HeroSection>

<style>
	/* The left wall ends at 46% of this 3:1 illustration. Keep the image and copy
	   on one grid even on a monitor wider than the original artwork. */
	:global(#vaillant-porsche > .ps-section-content) {
		padding: 0;
		max-width: 144rem;
	}
	:global(#vaillant-porsche .hero) {
		--ps-radius: 0;
		width: min(100vw, 132rem);
		margin-inline: calc(50% - min(50vw, 66rem));
		min-height: clamp(25rem, calc(19vw + 9rem), 34rem);
	}
	:global(#vaillant-porsche .image img) {
		object-position: 50% 69%;
	}
	:global(#vaillant-porsche .copy) {
		--ps-ink: #171d20;
		color: #272320;
		margin: 2rem 0 2rem max(8%, calc(50% - 48rem + var(--ps-grid-gap)));
		padding: 0;
		width: min(36%, 34rem);
	}
	p {
		font-size: clamp(1rem, 1.14vw, 1.17rem);
		line-height: 1.52;
		margin: 1.05em 0 0;
		text-wrap: pretty;
	}
	@media (max-width: 73rem) {
		:global(#vaillant-porsche .hero) {
			min-height: 0;
		}
		:global(#vaillant-porsche .copy) {
			--ps-ink: inherit;
			color: inherit;
			grid-row: 1;
			margin: 1rem auto 1.75rem;
			padding-inline: var(--ps-grid-gap);
			width: 100%;
			max-width: 50rem;
		}
		:global(#vaillant-porsche .image) {
			position: relative;
			grid-row: 2;
			aspect-ratio: 2.25;
			width: 100%;
			max-height: 23rem;
		}
		:global(#vaillant-porsche .image img) {
			object-position: right 60%;
		}
	}
	@media (max-width: 38rem) {
		:global(#vaillant-porsche .image) {
			aspect-ratio: 1.54;
		}
	}
</style>
