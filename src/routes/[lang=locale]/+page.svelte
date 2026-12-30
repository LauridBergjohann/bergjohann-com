<script lang="ts">
	import { RichTextContent, Section, Sections } from '@page-sections/svelte';
	import { ContentPage, SpatialHeroSection, spatialHeroFrom } from '@spatial-elements/sveltekit';
	import Features from '#lib/components/content/Features.svelte';
	import BlogCards from '#lib/components/content/BlogCards.svelte';
	import Link from '#lib/components/helper/Link.svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Monitor from '#lib/components/content/Monitor.svelte';
	import { pathFor } from '#lib/i18n/locale.js';
	import type { PageProps } from './$types';
	import { retainSpatialPage } from '@spatial-elements/sveltekit';
	let { data: routeData }: PageProps = $props();
	const readPage = retainSpatialPage(() => routeData, 'content');
	const data = $derived(readPage());

	const origin = 'https://bergjohann.com';
	const de = $derived(data.locale === 'de');
	const [heading, welcome] = $derived(data.content.sections);
	const scene = $derived(data.scene);
	const latest = $derived(data.content.latestPosts ?? []);
	const allPosts = $derived(de ? 'Alle Blogeinträge ansehen' : 'View all blog posts');
	const latestTitle = $derived(de ? 'Neueste Blogeinträge' : 'Latest blog posts');
	const sections = $derived(data.content.sections.slice(2));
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

{#snippet surfaces()}
	<Monitor locale={data.locale} posts={latest} />
{/snippet}

<ContentPage
	lang={data.locale}
	page={{ title: data.title, breadcrumbs: [] }}
	hdr={scene.environment.hdr!}
>
	<SpatialHeroSection
		section={{ id: heading.id, title: welcome.headline ?? scene.title, headingLevel: 1 }}
		{...spatialHeroFrom(scene)}
		{surfaces}
		height={{ viewportFraction: 0.88, maxPx: 1020 }}
		layout={{
			mode: 'auto',
			stackPortrait: true,
			stackBelow: 720,
			subject: { top: 0.45, bottom: 0.95, minHeight: 860 },
			gap: 16,
			reserveControls: false
		}}
		scrollHeader={{ sticky: false }}
		contentAlignment="left"
		contentVerticalAlignment="center"
		highlight={{
			buttonPosition: 'bottom-right',
			label: de ? 'Interaktive Elemente hervorheben' : 'Highlight interactive elements'
		}}
		overlayTone="auto"
		overlay="none"
		darkFallbackImage={scene.darkFallbackImage}
		darkPortraitFallbackImage="/assets/home/night-tall.webp"
		scrollIndicatorLabel={latest.length ? latestTitle : 'Blog'}
	>
		{#snippet actions()}
			<div id="welcome" class="desk-intro">
				{#if welcome.introductionContent}<RichTextContent
						content={welcome.introductionContent}
					/>{/if}
			</div>
		{/snippet}
	</SpatialHeroSection>
	<BlogCards posts={latest} locale={data.locale} title={latestTitle} latest />
	<Section
		section={{
			id: 'all-posts',
			title: allPosts,
			layout: 'wide',
			spacing: 'none',
			background: { color: 'standard', size: 'full' }
		}}
	>
		<div class="all-posts">
			<Link href={pathFor(data.locale, 'blog')}>
				{allPosts}
				<ArrowRight size={18} aria-hidden="true" />
			</Link>
		</div>
	</Section>
	<Sections {sections} renderers={{ features: Features }} />
</ContentPage>

<style>
	.all-posts {
		display: flex;
		justify-content: center;
		padding: 0 var(--ps-grid-gap) clamp(1.25rem, 3vw, 2.5rem);
	}
	.all-posts :global(a) {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		min-height: 2.75rem;
		font-weight: 600;
		color: var(--color-link);
		text-underline-offset: 0.22em;
	}
	/* The transition copy keeps classes but drops IDs to avoid duplicate anchors. */
	/* Before the stage takes over, the hero is still inside the centred page frame. */
	:global(.ps-page-frame .spatial-hero.aligned:has(.desk-intro)) {
		margin-inline: min(0px, 50% - 50vw);
	}

	/* Cover even ultrawide screens with the 23:10 or 5:8 still. Within the
	   overscan, match the camera's minimum aspect and field of view. */
	:global(.spatial-hero:has(.desk-intro) .scene) {
		container-type: size;
	}
	:global(.spatial-hero:has(.desk-intro) .scene > *) {
		--desk-poster-width: max(100cqw, 230cqh, min(140cqw, 280cqh));
	}
	:global(.spatial-hero:has(.desk-intro) .poster) {
		background-size: var(--desk-poster-width) auto;
	}
	/* The two projected quads use the 2300 × 1000 poster's coordinates.
	   The real mesh takes ownership of the same links on the first frame. */
	:global(.spatial-hero[data-ready='false']:has(.desk-intro) .surfaces) {
		inset: 50% auto auto 50%;
		width: 2300px;
		height: 1000px;
		transform: translate(-50%, -50%) scale(tan(atan2(var(--desk-poster-width), 2300px)));
		--surface-stroke: calc(7px / tan(atan2(var(--desk-poster-width), 2300px)));
	}
	:global(.spatial-hero[data-ready='false'] [data-spatial-surface='desktop-software']) {
		transform: matrix3d(
			0.518113,
			0.0007821648,
			0,
			0.0000071,
			0.0870862,
			0.5292014195,
			0,
			0.0000757,
			0,
			0,
			1,
			0,
			906.756,
			418.1620625,
			0,
			1
		);
	}
	:global(.spatial-hero[data-ready='false'] [data-spatial-surface='desktop-blog']) {
		transform: matrix3d(
			0.426881,
			-0.0067971539,
			0,
			-0.0000625,
			0.0880597,
			0.5351175508,
			0,
			0.0000765,
			0,
			0,
			1,
			0,
			1198.59,
			407.5710625,
			0,
			1
		);
	}
	@media (orientation: portrait), (max-width: 719px) {
		:global(.spatial-hero:has(.desk-intro) .scene > *) {
			--desk-poster-width: min(208.35cqw, calc(1.39594 * var(--spatial-frame-height, 100cqh)));
		}
		/* Match the narrower field of view in the 1020 × 1632 portrait still. */
		:global(.spatial-hero[data-ready='false']:has(.desk-intro) .surfaces) {
			top: calc(50% + var(--spatial-frame-offset, 0px));
			width: 1020px;
			height: 1632px;
			transform: translate(-50%, -50%) scale(tan(atan2(var(--desk-poster-width), 1020px)));
			--surface-stroke: calc(3px / tan(atan2(var(--desk-poster-width), 1020px)));
		}
		:global(.spatial-hero[data-ready='false'] [data-spatial-surface='desktop-software']) {
			transform: matrix3d(
				0.2345222948,
				0.0027085475,
				0,
				0.0000042,
				0.0311274853,
				0.2750981685,
				0,
				0.000061,
				0,
				0,
				1,
				0,
				396.9633162923,
				902.9777564964,
				0,
				1
			);
		}
		:global(.spatial-hero[data-ready='false'] [data-spatial-surface='desktop-blog']) {
			transform: matrix3d(
				0.1969794148,
				-0.0380151933,
				0,
				-0.0000592,
				0.0315264417,
				0.2785495065,
				0,
				0.0000618,
				0,
				0,
				1,
				0,
				529.9912208953,
				898.331751924,
				0,
				1
			);
		}
		:global(.spatial-hero:has(.desk-intro) .poster) {
			--poster-light: var(--poster-day-tall);
			--poster-dark: var(--poster-night-tall);
			background-size: var(--desk-poster-width) auto;
		}
	}
	/* The stage portals the hero out of the page grid when it docks. */
	:global(.spatial-hero.aligned:has(.desk-intro)) {
		--desk-ink: #191a1c;
		--spatial-hero-preferred-height: min(48vw, var(--hero-open-height));
	}
	/* The shell resolves the theme after hydration. The page bootstrap
	   already knows the saved preference when the browser requests a poster. */
	:global(html[data-theme='dark'] .spatial-hero:has(.desk-intro)),
	:global([data-ps-theme='dark'] .spatial-hero:has(.desk-intro)) {
		--desk-ink: #fff;
	}
	@media (prefers-color-scheme: dark) {
		:global(html:not([data-theme]) .spatial-hero:has(.desk-intro)) {
			--desk-ink: #fff;
		}
	}
	:global(.spatial-hero.aligned:has(.desk-intro) .copy) {
		margin-inline: 0;
		width: 100%;
		padding-inline: 3.5vw;
		min-height: var(--spatial-hero-preferred-height);
		padding-bottom: clamp(74px, 10vw, 190px);
		color: var(--desk-ink);
		pointer-events: none;
	}
	:global(.spatial-hero.aligned:has(.desk-intro) .block) {
		width: 26.4vw;
	}
	:global(.spatial-hero.aligned:has(.desk-intro) .block::before) {
		display: none;
	}
	:global(.spatial-hero.aligned:has(.desk-intro) .copy h1) {
		margin-left: 0;
	}
	:global(.spatial-hero.aligned:has(.desk-intro) .support p) {
		font-weight: 460;
		margin: 1.3vw 0 0;
		text-wrap: pretty;
		color: inherit;
	}
	:global(.spatial-hero.aligned:has(.desk-intro) .actions) {
		display: block;
		margin: 0;
		pointer-events: none;
	}
	.desk-intro,
	.desk-intro :global(.ps-prose) {
		text-align: left;
		color: inherit;
		pointer-events: none;
	}
	.desk-intro :global(a) {
		pointer-events: auto;
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.16em;
	}
	.desk-intro :global(a:is(:hover, :focus-visible)) {
		text-decoration-thickness: 2px;
	}
	@media (orientation: landscape) and (max-width: 1100px) {
		:global(.spatial-hero.aligned:has(.desk-intro)) {
			--spatial-hero-preferred-height: min(100svh, 60.8vw, max(53vw, 530px));
		}
		:global(.spatial-hero.aligned:has(.desk-intro) .copy) {
			justify-content: flex-start;
			padding: max(74px, 8vw) calc(5vw - 20px) min(48px, 8.5svh);
			/* Keep the 23:10 poster within the camera's 140vw crop. */
			min-height: var(--spatial-hero-preferred-height);
		}
		:global(.spatial-hero.aligned:has(.desk-intro) .block) {
			width: 25vw;
		}
	}
	@media (orientation: landscape) and (min-width: 720px) and (max-width: 900px) {
		:global(.spatial-hero.aligned .copy .support .desk-intro p) {
			line-height: 1.26;
			letter-spacing: -0.025em;
		}
		/* Leave the clickable model car clear of the last lines. */
		.desk-intro :global(p)::before {
			content: '';
			float: right;
			width: 10vw;
			height: 11lh;
			shape-outside: inset(7.1lh 0 0 0);
		}
	}
	@media (orientation: landscape) and (min-width: 1101px) and (min-aspect-ratio: 21/10) {
		:global(.spatial-hero.aligned:has(.desk-intro) .copy) {
			padding-left: max(3.5vw, calc(50vw - 95svh));
		}
		:global(.spatial-hero.aligned:has(.desk-intro) .block) {
			width: min(25.8vw, 52svh);
		}
	}
	@media (orientation: portrait), (max-width: 719px) {
		:global(.spatial-hero.aligned:has(.desk-intro)) {
			--spatial-hero-preferred-height: max(
				640px,
				min(77svh, 700px),
				min(139vw + 96px, 860px),
				101vw
			);
		}
		:global(.spatial-hero.aligned:has(.desk-intro) .copy) {
			padding: calc(var(--ps-nav-height, 64px) + 22px) 5vw 0;
			justify-content: flex-start;
			/* Reserve space above the prints and below the wrench, even on tall phones. */
			min-height: var(--spatial-hero-preferred-height);
		}
		:global(.spatial-hero.aligned:has(.desk-intro) .block) {
			width: min(87vw, max(80vw, 400px));
		}
		:global(.spatial-hero.aligned:has(.desk-intro) .support p) {
			margin-top: 12px;
		}
	}
	@media (max-width: 380px) {
		:global(.spatial-hero.aligned .copy .support .desk-intro p) {
			line-height: 1.42;
		}
	}
</style>
