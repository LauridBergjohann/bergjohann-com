<script lang="ts">
	import { SpatialHeroSection } from '@spatial-elements/sveltekit';
	import { RichTextContent } from '@page-sections/svelte';
	import type { ContentSection } from '#lib/api/content.js';
	import type { Locale } from '#lib/i18n/locale.js';
	import Editor from './Editor.svelte';
	import Mountains from './Mountains.svelte';
	let { section, locale }: { section: ContentSection; locale: Locale } = $props();
	let width = $state(0);
</script>

{#snippet backdrop()}
	<Mountains />
	<div class="light" data-portal-tint></div>
	<div class="window-position" bind:clientWidth={width}>
		<div class="float" style:transform={width ? 'scale(' + width / 540 + ')' : undefined}>
			<Editor {locale} />
		</div>
	</div>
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
	.light {
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, #fff1deed 0%, #ffead7c9 29%, transparent 53%);
	}
	.window-position {
		position: absolute;
		left: 76%;
		top: 54%;
		--window-width: min(29vw, 53svh, 570px);
		width: var(--window-width);
		aspect-ratio: 540/366;
		transform: translate(-50%, -50%);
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
	:global(.spatial-hero.aligned:has(.software-intro) .block::before) {
		display: none;
	}
	:global(.spatial-hero.aligned:has(.software-intro) .copy) {
		padding-left: max(4vw, calc(7vw - var(--hero-inset, 0px)));
		padding-bottom: clamp(2rem, 7vw, 10rem);
	}
	:global(.spatial-hero.aligned:has(.software-intro) .block) {
		width: min(36vw, 37rem);
		text-align: left;
	}
	:global(.spatial-hero.aligned:has(.software-intro):not(.compact) .copy) {
		color: #241b2d;
	}
	:global(.spatial-hero.aligned:has(.software-intro) .support p) {
		color: inherit;
		font-size: clamp(16px, 1.28vw, 23px);
		line-height: 1.45;
	}
	.software-intro :global(a) {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.16em;
	}
	.software-intro :global(p) {
		color: inherit !important;
	}
	:global(html[data-theme='dark']) .light {
		background: linear-gradient(90deg, #0b1428f5, #0b1428bd 23%, transparent 52%);
	}
	:global(html[data-theme='dark'] .spatial-hero.aligned:has(.software-intro):not(.compact) .copy) {
		color: #f3f5ff;
	}
	@media (orientation: portrait), (max-width: 719px) {
		/* Keep the compact artwork anchor while MediaQuery hydrates. */
		:global([data-spatial-backdrop='alpine']:not([data-display])) {
			--initial-anchor-x: 80cqw;
			--initial-anchor-y: 52cqh;
		}
		:global(.spatial-hero.aligned:has(.software-intro) .copy) {
			padding: 8.5rem 6vw min(101vw, 29rem);
			justify-content: flex-start;
		}
		:global(.spatial-hero.aligned:has(.software-intro) .block) {
			width: 88vw;
		}
		:global(.spatial-hero.aligned:has(.software-intro) .support p) {
			font-size: 16px;
		}
		.light {
			background: linear-gradient(#fff1deed, #ffead7b3 40%, transparent 67%);
		}
		:global(html[data-theme='dark']) .light {
			background: linear-gradient(#0b1428f5, #0b1428bb 42%, transparent 68%);
		}
		.window-position {
			top: auto;
			bottom: 9%;
			left: 50%;
			--window-width: min(76vw, 410px);
			transform: translateX(-50%);
		}
	}
</style>
