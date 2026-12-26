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
	darkFallbackImage={scene.darkFallbackImage}
	darkPortraitFallbackImage="/images/career/atrium-night-tall.webp"
	contentAlignment="right"
	contentVerticalAlignment="center"
	height="max(27rem, 33.333vw)"
	showBreadcrumbs
	overlayTone="auto"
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
		color: #201e1c;
		text-shadow:
			0 0 4px #fff,
			0 0 8px #fff;
	}
	:global(
		html[data-theme='dark'] .content-page:has(#vaillant-porsche) > .ps-page-frame > .breadcrumbs nav
	) {
		color: white;
		text-shadow:
			0 0 4px #111,
			0 0 8px #111;
	}
	/* The frame has no measured insets yet in server-rendered HTML. */
	:global(#vaillant-porsche > .spatial-hero.aligned) {
		margin-inline: min(0px, 50% - 50vw);
	}
	:global(.spatial-hero:has(.career-intro)) {
		--lobby-ink: #1e2120;
		--lobby-wall: #f4e8dc;
	}
	:global(html[data-theme='dark'] .spatial-hero:has(.career-intro)) {
		--lobby-ink: #f3f5fa;
		--lobby-wall: #101925;
	}
	:global(html[data-theme='dark'] .spatial-hero:has(.career-intro) .poster) {
		--spatial-hero-poster: var(--poster-dark);
	}
	@media (prefers-color-scheme: dark) {
		:global(
			html:not([data-theme])
				.content-page:has(#vaillant-porsche)
				> .ps-page-frame
				> .breadcrumbs
				nav
		) {
			color: white;
			text-shadow:
				0 0 4px #111,
				0 0 8px #111;
		}
		:global(html:not([data-theme]) .spatial-hero:has(.career-intro)) {
			--lobby-ink: #f3f5fa;
			--lobby-wall: #101925;
		}
		:global(html:not([data-theme]) .spatial-hero:has(.career-intro) .poster) {
			--spatial-hero-poster: var(--poster-dark);
		}
	}
	:global(.spatial-hero.aligned:has(.career-intro) .block::before) {
		display: none;
	}
	:global(.spatial-hero.aligned:has(.career-intro) .poster) {
		--poster-light: var(--poster-day);
		--poster-dark: var(--poster-night);
		background-size: 100% auto;
		background-color: var(--lobby-wall);
	}
	:global(.spatial-hero.aligned:has(.career-intro) .copy .title) {
		margin-inline: 0 auto;
		text-align: left;
	}

	/* The stage portals the open hero. Scope styles to its content in either location. */
	:global(.spatial-hero.aligned:has(.career-intro) .copy) {
		--bottom: clamp(2rem, 7.2vw, 9rem);
		padding-right: max(
			var(--ps-grid-gap, 1rem),
			calc(8vw - var(--hero-inset, var(--ps-frame-right, 0px)))
		);
	}
	:global(.spatial-hero.aligned:has(.career-intro):not(.compact) .copy) {
		color: var(--lobby-ink);
	}
	:global(.spatial-hero.aligned:has(.career-intro) .copy .block) {
		width: min(35vw, 36rem);
		text-align: left;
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
		text-align: left;
	}
	.career-intro p + p {
		margin-top: 0.9em;
	}
	@media (min-width: 48.01rem) and (max-width: 96rem) {
		:global(.spatial-hero.aligned:has(.career-intro) .copy) {
			padding-right: max(1rem, calc(7vw - var(--hero-inset, 0px)));
			--bottom: clamp(1rem, 5vw, 5rem);
		}
		:global(.spatial-hero.aligned:has(.career-intro) .copy .block) {
			width: 36vw;
		}
		:global(.spatial-hero.aligned:has(.career-intro) .scene::after) {
			content: '';
			pointer-events: none;
			position: absolute;
			inset: 0;
			background: linear-gradient(
				to right,
				transparent 52%,
				color-mix(in srgb, var(--lobby-wall) 92%, transparent) 58% 90%,
				transparent 100%
			);
		}
		.career-intro {
			font-size: clamp(0.895rem, 1.44vw, 1.05rem);
			line-height: 1.39;
		}
	}
	@media (max-width: 48rem) {
		:global(.spatial-hero.aligned:has(.career-intro) .copy) {
			min-height: calc(var(--intro-height, 23rem) + 74vw);
			padding: calc(var(--ps-nav-height, 64px) + 3rem) var(--ps-grid-gap, 1rem) 74vw;
			justify-content: flex-start;
		}
		:global(.spatial-hero.aligned:has(.career-intro) .scene::after) {
			content: '';
			pointer-events: none;
			position: absolute;
			inset: 0;
			background: linear-gradient(
				var(--lobby-wall) 0%,
				var(--lobby-wall) calc(100% - 74vw),
				transparent calc(100% - 60vw)
			);
		}
		:global(.spatial-hero.aligned:has(.career-intro) .copy .block) {
			width: 100%;
		}
		:global(.spatial-hero.aligned:has(.career-intro) .poster) {
			--poster-light: var(--poster-day-tall);
			--poster-dark: var(--poster-night-tall);
			background-position: center bottom;
			background-size: 100% auto;
		}
	}
	@media (max-width: 359px) {
		:global(.spatial-hero.aligned:has(.career-intro) .copy) {
			--intro-height: 27rem;
		}
	}
</style>
