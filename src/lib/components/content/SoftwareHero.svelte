<script lang="ts">
	import { SpatialHeroSection } from '@spatial-elements/sveltekit';
	import { RichTextContent } from '@page-sections/svelte';
	import type { ContentSection } from '#lib/api/content.js';
	import type { Locale } from '#lib/i18n/locale.js';
	import type { CardItem } from '@page-sections/core';
	import ProjectWindows from './ProjectWindows.svelte';
	import Editor from './Editor.svelte';
	import { deskScene } from '#lib/home.js';
	import Mountains from './Mountains.svelte';
	let {
		section,
		locale,
		projects
	}: { section: ContentSection; locale: Locale; projects: CardItem[] } = $props();
	const returnScene = $derived(deskScene(locale, locale === 'de' ? 'Startseite' : 'Home'));
	let width = $state(0);
</script>

{#snippet backdrop()}
	<Mountains {returnScene} />
	<div class="light" data-portal-tint></div>
	<div class="window-position" bind:clientWidth={width}>
		<div class="float" style:transform={width ? 'scale(' + width / 540 + ')' : undefined}>
			<Editor {locale} />
		</div>
	</div>
	<ProjectWindows {projects} {locale} />
{/snippet}

<SpatialHeroSection
	section={{ id: section.id, title: section.title, headingLevel: 1 }}
	{...{ backdrop }}
	sceneId="software"
	camera={{ position: [0, 0, 1], target: [0, 0, 0] }}
	environment={{ hdr: '/assets/home/poly_haven_studio.loghdr.webp' }}
	elements={[]}
	fallbackImage="/images/heroes/projects-light.png"
	contentAlignment="left"
	contentVerticalAlignment="center"
	height="clamp(34rem,45vw,78svh)"
	showBreadcrumbs
	highlight={{
		autoStart: false,
		label: locale === 'de' ? 'Projektfenster hervorheben' : 'Highlight project windows'
	}}
	overlayTone="auto"
	overlay="none"
	scrollIndicatorLabel=""
>
	{#snippet actions()}
		<div class="software-intro">
			{#if section.lead}<RichTextContent content={section.lead} />{/if}
		</div>
	{/snippet}
</SpatialHeroSection>

<style>
	:global(.spatial-hero:has(.software-intro) > .scene) {
		container-type: size;
	}
	@media (orientation: landscape) and (min-width: 720px) {
		/* All four windows share one moving vanishing point. */
		:global(.spatial-hero:has(.software-intro) > .scene) {
			perspective: max(1150px, 106vw);
			perspective-origin: calc(62% + var(--backdrop-x, 0) * 9%)
				calc(46% + var(--backdrop-y, 0) * 11%);
			--yaw: calc(var(--backdrop-x, 0) * 2.8deg);
			--pitch: calc(var(--backdrop-y, 0) * -2deg);
		}
	}
	.light {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			90deg,
			light-dark(#fffcef91, #061224b0),
			light-dark(#fffced56, #06122470) 24%,
			transparent 34%
		);
	}
	.window-position {
		position: absolute;
		--depth: min(0.49vw, 10px);
		translate: calc(var(--backdrop-x, 0) * var(--depth))
			calc(var(--backdrop-y, 0) * var(--depth) * 0.45);
		left: 41.5%;
		top: 31%;
		--window-width: min(21vw, 48cqh, 510px);
		width: var(--window-width);
		aspect-ratio: 540/366;
		transform: translate(-50%, -50%) rotateY(calc(11deg + var(--yaw, 0deg)))
			rotateX(var(--pitch, 0deg)) rotateZ(2.5deg);
	}
	.float {
		position: absolute;
		inset: 0 auto auto 0;
		transform-origin: 0 0;
		transform: scale(0.6);
	}
	/* Match the responsive size even before the first client measurement. */
	@supports (transform: scale(calc(1px / 1px))) {
		.float {
			transform: scale(calc(round(nearest, var(--window-width), 1px) / 540px));
		}
	}
	:global(#projects-hero > .spatial-hero.aligned) {
		margin-inline: min(0px, 50% - 50vw);
	}
	:global(.spatial-hero.aligned:has(.software-intro) > .copy .block::before) {
		display: none;
	}
	:global(.spatial-hero.aligned:has(.software-intro) > .copy) {
		margin-inline: 0;
		width: 100%;
		padding-left: clamp(3.6vw, 100vw - 90rem, 5vw);
		padding-bottom: clamp(4rem, 10vw, 13rem);
	}
	:global(.spatial-hero.aligned:has(.software-intro) > .copy .block) {
		width: min(25.5vw, 32rem);
		text-align: left;
	}
	:global(.spatial-hero.aligned:has(.software-intro):not(.compact) > .copy) {
		color: light-dark(#241b2d, #f3f5ff);
	}
	:global(.spatial-hero.aligned:has(.software-intro) .support p) {
		color: inherit;
	}
	.software-intro :global(a) {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.16em;
	}
	.software-intro :global(p) {
		color: inherit !important;
		opacity: 1;
	}
	@media (orientation: portrait), (max-width: 719px) {
		:global(.spatial-hero.aligned:has(.software-intro) > .copy) {
			padding: 8.5rem 6vw min(105vw, 34rem);
			justify-content: flex-start;
		}
		:global(.spatial-hero.aligned:has(.software-intro) > .copy .block) {
			width: 88vw;
		}
		.light {
			background: linear-gradient(
				light-dark(#fffcedbf, #061224b0),
				light-dark(#fffced96, #06122465) 36%,
				transparent 60%
			);
		}
		.window-position {
			top: auto;
			bottom: min(63vw, 20.5rem);
			left: 31%;
			--window-width: min(52vw, 265px);
			transform: translateX(-50%);
		}
	}
</style>
