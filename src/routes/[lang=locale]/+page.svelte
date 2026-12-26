<script lang="ts">
	import { Sections } from '@page-sections/svelte';
	import { ContentPage, SpatialHeroSection, spatialHeroFrom } from '@spatial-elements/sveltekit';
	import Features from '#lib/components/content/Features.svelte';
	import { untrack } from 'svelte';
	import { deskScene, withDeskBricks } from '#lib/home.js';
	import { preloadData } from '$app/navigation';
	import { garageScale, workshop } from '#lib/workshop.js';
	import type { SpatialScene } from '@spatial-elements/sveltekit';
	import type { PageData as WorkshopData } from './[workshop=workshop]/$types';
	import type { PageData as MakingData } from './[making=making]/$types';
	import type { PageData as BrickData } from './[making=making]/brick-design/$types';
	import { pathFor } from '#lib/i18n/locale.js';
	import type { PageProps } from './$types';
	let { data: routeData }: PageProps = $props();
	let data = $state.raw(untrack(() => routeData));
	$effect.pre(() => {
		if (routeData?.content) data = routeData;
	});

	const origin = 'https://bergjohann.com';
	const de = $derived(data.locale === 'de');
	const [heading, welcome] = $derived(data.content.sections);
	const scene = $derived(deskScene(data.locale, heading.headline ?? data.title));
	const sections = $derived(data.content.sections.slice(2));
	// Resolve the route descriptors without blocking the desk. Spatial Hero then
	// prepares the corresponding GPU assets on pointer hover or keyboard focus.
	let making = $state.raw<MakingData>();
	let garage = $state.raw<WorkshopData>();
	let collection = $state.raw<BrickData>();
	$effect(() => {
		if (!navigator.gpu || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const url = (id: string) => scene.placements.find((p) => p.id === id)!.href!;
		let active = true;
		void preloadData(url('california'))
			.then((result) => {
				if (active && result.type === 'loaded' && result.status === 200)
					garage = result.data as WorkshopData;
			})
			.catch(() => {
				/* The link still works without a preview. */
			});
		void preloadData(url('transmitter'))
			.then((result) => {
				if (active && result.type === 'loaded' && result.status === 200)
					making = result.data as MakingData;
			})
			.catch(() => {
				/* The link still works without a preview. */
			});
		void preloadData(url('bricks'))
			.then((result) => {
				if (active && result.type === 'loaded' && result.status === 200)
					collection = result.data as BrickData;
			})
			.catch(() => {
				/* The link still works without a preview. */
			});
		return () => {
			active = false;
		};
	});
	const destinations = $derived.by(() => {
		const targets: SpatialScene[] = [];
		if (garage?.locale === data.locale)
			targets.push(workshop(data.locale, garage.room, garage.bus, garageScale()).scene);
		if (making?.locale === data.locale) targets.push(making.workbench);
		if (collection?.locale === data.locale) targets.push(withDeskBricks(collection.scene));
		return targets;
	});
</script>

<svelte:head>
	<title>{data.title}</title>
	<meta name="description" content={data.description} />
	<link rel="canonical" href={origin + data.canonical} />
	<link rel="alternate" hreflang="en" href={origin + pathFor('en', data.slugs.en)} />
	<link rel="alternate" hreflang="de" href={origin + pathFor('de', data.slugs.de)} />
	<link rel="alternate" hreflang="x-default" href={origin + pathFor('en', data.slugs.en)} />
	<meta property="og:title" content={data.title} />
	<meta property="og:description" content={data.description} />
	<meta property="og:url" content={origin + data.canonical} />
	<meta property="og:locale" content={data.locale === 'de' ? 'de_DE' : 'en_GB'} />
	<meta property="og:locale:alternate" content={data.locale === 'de' ? 'en_GB' : 'de_DE'} />
</svelte:head>

<ContentPage page={{ title: data.title, breadcrumbs: [] }} hdr={scene.environment.hdr!}>
	<SpatialHeroSection
		section={{ id: heading.id, title: welcome.headline ?? scene.title, headingLevel: 1 }}
		{...spatialHeroFrom(scene)}
		preloadScenes={destinations}
		height={{ viewportFraction: 0.96, maxPx: 1100 }}
		contentAlignment="left"
		contentVerticalAlignment="center"
		description={welcome.introduction}
		highlight
		overlayTone="auto"
		overlay="none"
		darkFallbackImage={scene.darkFallbackImage}
		darkPortraitFallbackImage="/assets/home/night-tall.webp"
		scrollIndicatorLabel={de ? 'Weitere Projekte' : 'More projects'}
	>
		{#snippet actions()}<span id="welcome" aria-hidden="true"></span>{/snippet}
	</SpatialHeroSection>
	<Sections {sections} renderers={{ features: Features }} />
	<p class="credit">
		<a
			href="https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e"
		>
			Porsche 911 (930) Turbo
		</a>
		· Lionsharp Studios · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · {de
			? 'Modell vereinfacht und neu lackiert'
			: 'Model simplified and repainted'}
	</p>
</ContentPage>

<style>
	/* The neutral renders include bleed. Match the camera's minimum aspect
    before cropping to the same field of view as the live canvas. */
	:global(.spatial-hero:has(#welcome) .scene) {
		container-type: size;
	}
	:global(.spatial-hero:has(#welcome) .poster) {
		background-size: min(140cqw, 280cqh) auto;
	}
	@media (orientation: portrait), (max-width: 719px) {
		:global(.spatial-hero:has(#welcome) .poster) {
			--poster-light: var(--poster-day-tall);
			--poster-dark: var(--poster-night-tall);
			background-size: min(146.14cqw, 108cqh) auto;
		}
	}
	/* The stage portals the hero out of the page grid when it docks. */
	:global(.spatial-hero.aligned:has(#welcome)) {
		--desk-ink: #191a1c;
	}
	/* The shell resolves the theme after hydration. The page bootstrap
	   already knows the saved preference when the browser requests a poster. */
	:global(html[data-theme='dark'] .spatial-hero:has(#welcome)),
	:global([data-ps-theme='dark'] .spatial-hero:has(#welcome)) {
		--desk-ink: #fff;
	}
	:global(html[data-theme='dark'] .spatial-hero:has(#welcome) .poster) {
		--spatial-hero-poster: var(--poster-dark);
	}
	@media (prefers-color-scheme: dark) {
		:global(html:not([data-theme]) .spatial-hero:has(#welcome)) {
			--desk-ink: #fff;
		}
		:global(html:not([data-theme]) .spatial-hero:has(#welcome) .poster) {
			--spatial-hero-poster: var(--poster-dark);
		}
	}
	:global(.spatial-hero.aligned:has(#welcome) .copy) {
		margin-inline: 0;
		width: 100%;
		padding-inline: 3.5vw;
		min-height: min(50vw, var(--hero-open-height));
		padding-bottom: clamp(74px, 10vw, 190px);
		color: var(--desk-ink);
		pointer-events: none;
	}
	:global(.spatial-hero.aligned:has(#welcome) .block) {
		width: 24.6vw;
	}
	:global(.spatial-hero.aligned:has(#welcome) .block::before) {
		display: none;
	}
	:global(.spatial-hero.aligned:has(#welcome) .copy h1) {
		margin-left: 0;
		translate: calc(var(--hero-inset, 0px) * var(--hero-progress)) 0;
	}
	:global(.spatial-hero.aligned:has(#welcome) .title) {
		font-size: min(2.83vw, 62px);
	}
	:global(.spatial-hero.aligned:has(#welcome) .support p) {
		font-size: clamp(13px, 1.19vw, 26px);
		line-height: 1.5;
		font-weight: 460;
		margin-top: 1.3vw;
	}
	:global(.spatial-hero.aligned:has(#welcome) .actions) {
		position: absolute;
		top: 0;
		height: 0;
		margin: 0;
	}
	@media (orientation: landscape) and (max-width: 1100px) {
		:global(.spatial-hero.aligned:has(#welcome) .copy) {
			padding: 68px 3.5vw 74px;
			min-height: max(53vw, 420px);
		}
		:global(.spatial-hero.aligned:has(#welcome) .title) {
			font-size: 2.69vw;
		}
		:global(.spatial-hero.aligned:has(#welcome) .block) {
			width: 23.9vw;
		}
		:global(.spatial-hero.aligned:has(#welcome) .support p) {
			font-size: clamp(12px, 1.35vw, 15px);
			line-height: 1.35;
		}
	}
	@media (orientation: landscape) and (min-width: 1101px) and (min-aspect-ratio: 21/10) {
		:global(.spatial-hero.aligned:has(#welcome) .copy) {
			padding-left: max(3.5vw, calc(50vw - 95svh));
		}
		:global(.spatial-hero.aligned:has(#welcome) .block) {
			width: min(25.8vw, 52svh);
		}
		:global(.spatial-hero.aligned:has(#welcome) .support p) {
			font-size: clamp(13px, 2.4svh, 25px);
		}
		:global(.spatial-hero.aligned:has(#welcome) .title) {
			font-size: min(2.83vw, 5.75svh);
		}
	}
	@media (orientation: portrait), (max-width: 719px) {
		:global(.spatial-hero.aligned:has(#welcome) .copy) {
			padding: calc(var(--ps-nav-height, 64px) + 22px) 5vw 0;
			justify-content: flex-start;
			min-height: max(82svh, 101vw, 620px);
		}
		:global(.spatial-hero.aligned:has(#welcome) .block) {
			width: min(87vw, max(80vw, 400px));
		}
		:global(.spatial-hero.aligned:has(#welcome) .title) {
			font-size: clamp(28px, 6vw, 48px);
		}
		:global(.spatial-hero.aligned:has(#welcome) .support p) {
			margin-top: 12px;
			font-size: clamp(16px, 3vw, 23px);
		}
	}

	.credit {
		text-align: center;
		font-size: 0.8rem;
		margin: 0;
		padding: 1.4rem;
	}
	.credit a {
		text-decoration: underline;
	}
</style>
