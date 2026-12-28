<script lang="ts">
	import {
		BrandStageShell,
		SpatialElementSummaryContent,
		type HeroResolver,
		type HeroTransitionEvent
	} from '@spatial-elements/sveltekit';
	import { createSpatialTheme } from '@spatial-elements/core';
	import Header from '#lib/components/header/Header.svelte';
	import Footer from '#lib/components/footer/Footer.svelte';
	import BrickSummary from '#lib/bricks/BrickSummary.svelte';
	import { onMount } from 'svelte';
	import { themePreference, type ThemePreference } from '#lib/theme.js';
	import { germanControls } from '#lib/bricks/messages.js';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import type { SiteDto } from '#lib/api/site.js';
	import type { Snippet } from 'svelte';

	let {
		children,
		resolveHero,
		onHeroTransition,
		data,
		brand
	}: {
		children: Snippet;
		resolveHero: HeroResolver;
		onHeroTransition: (event: HeroTransitionEvent) => void;
		data: SiteDto;
		brand: 'bricks' | 'workshop' | 'home';
	} = $props();
	let diagnostics = $state(false);
	onMount(() => {
		diagnostics = page.url.searchParams.get('diagnostics') === '1';
	});
	let mode = $state<ThemePreference>();
	onMount(() =>
		themePreference.subscribe((value) => {
			mode = value;
		})
	);
	afterNavigate(() => {
		const main = document.querySelector<HTMLElement>('main[data-brand-id="' + brand + '"]');
		if (main) main.lang = data.locale;
		const home = main?.querySelector<HTMLAnchorElement>('.breadcrumbs .home a');
		if (home) home.href = data.messages.links.home;
	});
	const dark = $derived(mode === 'dark');
	const background = $derived(dark ? '#1c1e22' : '#e7ebe9');
	const standard = $derived(dark ? '#2f3137' : '#ffffff');
	const theme = $derived(
		createSpatialTheme({
			id: brand,
			name: 'Bergjohann',
			background,
			sceneBackground: { tint: background, tintIntensity: 1, blurriness: 0.5 },
			radii: { panel: 12, control: 12 },
			panelShape: { radius: 12, contentInset: 26 },
			sectionBackgrounds: { standard, muted: dark ? '#24262a' : '#f2f2f2' },
			colors: {
				border: dark ? '#4e545f' : '#d1d1d1',
				ink: dark ? '#e5e5e6' : '#141414',
				body: dark ? '#d9dbde' : '#666666',
				accent: dark ? '#2bc093' : '#007b5e',
				onAccent: dark ? '#1c1e22' : '#ffffff',
				tabBackground: dark ? '#1f1f1f' : '#eeeeee'
			},
			panelTheme: {
				surface: 'frosted',
				tint: standard,
				tintOpacity: brand === 'home' ? 1 : 0.8,
				backdropBlur: 16,
				shadowIntensity: 0.2
			},
			dockedPanelTheme: {
				tint: standard,
				tintOpacity: 0.9,
				backdropBlur: 16,
				shadowIntensity: 0.2
			},
			sectionTheme: { tint: standard, tintOpacity: 0.8, backdropBlur: 16 }
		})
	);
</script>

<BrandStageShell
	{resolveHero}
	{onHeroTransition}
	{diagnostics}
	{theme}
	colorScheme={mode}
	messages={data.locale === 'de'
		? germanControls
		: { controls: { stepFocus: 'Focus on new parts' } }}
	deviceOrientation
	dracoDecoderPath="/assets/draco/gltf/"
>
	{#snippet navigation()}<Header
			currentPath={page.url.pathname}
			navigation={data.navigation}
			locale={data.locale}
			messages={data.messages}
			slugs={page.data.slugs}
		/>{/snippet}
	{#snippet footer()}<Footer messages={data.messages} />{/snippet}
	{#snippet summary(context)}{#if brand === 'bricks'}<BrickSummary
				{...context}
			/>{:else}<SpatialElementSummaryContent {...context} />{/if}{/snippet}
	{@render children()}
</BrandStageShell>

<style>
	/* Match the title and introduction of the career hero independently
	   of the amount of space each scene reserves for its artwork. */
	:global(.spatial-hero) {
		--site-hero-title: clamp(32px, min(4.5vw, max(27rem, 33.333vw) * 0.093), 64px);
		--site-hero-text: clamp(1rem, 1.04vw, 1.17rem);
		--site-hero-leading: 1.5;
	}
	@media (min-width: 48.01rem) and (max-width: 96rem) {
		:global(.spatial-hero) {
			--site-hero-text: clamp(0.895rem, 1.44vw, 1.05rem);
			--site-hero-leading: 1.39;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.spatial-hero) {
			--site-hero-title: 28px;
		}
	}
	:global(.spatial-hero.aligned .copy .title) {
		font-size: var(--site-hero-title);
	}
	:global(.spatial-hero:not(.aligned) .copy h1) {
		font-size: calc(
			var(--site-hero-title) * (1 - var(--hero-progress)) + 24px * var(--hero-progress)
		);
	}
	:global(.spatial-hero .copy .support > p),
	:global(.spatial-hero .copy .support :is(.career-intro, .desk-intro, .software-intro) p) {
		font-size: var(--site-hero-text);
		line-height: var(--site-hero-leading);
	}
	/* Before the stage mounts, use the same system/session colors as the page shell.
	   After mounting, Spatial Elements supplies the matching values for WebGPU. */
	:global(.brand-stage-shell:not([data-color-scheme]) > .stage) {
		--ps-section-standard: var(--section-background);
		--ps-section-muted: var(--surface);
		--ps-body: var(--muted);
		--ps-ink: var(--foreground);
		--ps-accent: var(--primary);
		--ps-on-accent: var(--on-primary);
		--ps-border: var(--border);
		--ps-selection: var(--selection-background);
		--ps-panel-background: var(--section-background);
		--spatial-element-ink: var(--foreground);
		--spatial-element-background: var(--page-background);
	}

	:global(.brand-stage-shell:not([data-color-scheme]) .ps-navigation :is(.header, .satellite)) {
		background: var(--header-background);
	}

	:global(html[data-theme='dark'] .spatial-hero .poster) {
		--spatial-hero-poster: var(--poster-dark);
	}
	@media (prefers-color-scheme: dark) {
		:global(html:not([data-theme]) .spatial-hero .poster) {
			--spatial-hero-poster: var(--poster-dark);
		}
	}
</style>
