<script lang="ts">
	import {
		SpatialHeroSection,
		spatialHeroFrom,
		type SpatialScene
	} from '@spatial-elements/sveltekit';
	import { portraitCamera } from '#lib/career.js';
	import type { HeroSectionData } from '@page-sections/core';

	let { section, scene }: { section: HeroSectionData; scene: SpatialScene } = $props();
	let width = $state(390);
</script>

<svelte:window bind:innerWidth={width} />

<SpatialHeroSection
	section={{ id: section.id, title: section.title, headingLevel: 1 }}
	{...spatialHeroFrom(scene)}
	portraitCamera={portraitCamera(width)}
	contentAlignment="left"
	contentVerticalAlignment="center"
	height="max(27rem, 33.333vw)"
	showBreadcrumbs
	overlayTone="light"
	overlay="none"
	scrollIndicatorLabel=""
>
	{#snippet actions()}
		<div class="career-intro">
			{#each section.introduction?.split('\n\n') ?? [] as paragraph (paragraph)}
				<p>
					{#each paragraph.split('**') as run, index (index)}{#if index % 2}<strong>
								{run}
							</strong>{:else}{run}{/if}{/each}
				</p>
			{/each}
		</div>
	{/snippet}
</SpatialHeroSection>

<style>
	:global(.content-page:has(#vaillant-porsche) > .ps-page-frame > .breadcrumbs nav) {
		color: #393730;
	}

	/* The stage portals the open hero. Scope styles to its content in either location. */
	:global(.spatial-hero.aligned:has(.career-intro) .copy) {
		--bottom: 2rem;
		padding-left: max(var(--ps-grid-gap, 1rem), calc(8vw - var(--hero-inset, 0px)));
	}
	:global(.spatial-hero.aligned:has(.career-intro):not(.compact) .copy) {
		color: #1e2120;
	}
	:global(.spatial-hero.aligned:has(.career-intro) .copy .block) {
		width: min(35vw, 34rem);
	}
	:global(.spatial-hero.aligned:has(.career-intro) .actions) {
		width: 100%;
		margin-top: 1rem;
	}
	.career-intro {
		font-size: clamp(1rem, 1.14vw, 1.17rem);
		line-height: 1.5;
		text-wrap: pretty;
	}
	.career-intro p {
		margin: 0;
	}
	.career-intro p + p {
		margin-top: 0.9em;
	}
	@media (max-width: 48rem) {
		:global(.spatial-hero.aligned:has(.career-intro) .copy) {
			min-height: calc(var(--intro-height, 23rem) + 74vw);
			padding: calc(var(--ps-nav-height, 64px) + 3rem) var(--ps-grid-gap, 1rem) 74vw;
			justify-content: flex-start;
		}
		:global(.spatial-hero.aligned:has(.career-intro) .block::before) {
			display: none;
		}
		:global(.spatial-hero.aligned:has(.career-intro) .scene::after) {
			content: '';
			pointer-events: none;
			position: absolute;
			inset: 0;
			background: linear-gradient(
				#f4e8dc 0%,
				#f4e8dc calc(100% - 74vw),
				transparent calc(100% - 60vw)
			);
		}
		:global(.spatial-hero.aligned:has(.career-intro) .copy .block) {
			width: 100%;
		}
		:global(.spatial-hero.aligned:has(.career-intro) .scene picture img) {
			object-position: right bottom;
			height: 72vw;
			top: auto;
			bottom: 0;
			position: absolute;
		}
	}
	@media (max-width: 359px) {
		:global(.spatial-hero.aligned:has(.career-intro) .copy) {
			--intro-height: 27rem;
		}
	}
</style>
