<script lang="ts">
	import { asset } from '$app/paths';
	import {
		ContentPage,
		SpatialHeroSection,
		SpatialCardGridSection,
		Section,
		spatialHeroFrom
	} from '@spatial-elements/sveltekit';
	import type { PageProps } from './$types';
	import { retainSpatialPage } from '@spatial-elements/sveltekit';
	let { data: routeData }: PageProps = $props();
	const readPage = retainSpatialPage(() => routeData, 'gridHeading');
	const data = $derived(readPage());

	const de = $derived(data.locale === 'de');
	const heading = $derived(data.gridHeading);
	const about = $derived(data.introHeading);
	import { pathFor } from '#lib/i18n/locale.js';
	const origin = 'https://bergjohann.com';
</script>

<svelte:head>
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
<ContentPage
	lang={data.locale}
	breadcrumbHomeHref={data.messages.links.home}
	breadcrumbHomeLabel={data.messages.navigation.home}
	hdr={data.scene.environment?.hdr ?? '/assets/playground/brick-studio.hdr'}
	page={{ title: data.title, breadcrumbs: data.breadcrumbs }}
>
	<SpatialHeroSection
		section={{ id: 'page-heading', title: data.title, headingLevel: 1 }}
		description={data.description}
		{...spatialHeroFrom(data.scene)}
		showBreadcrumbs
		highlight
		overlayTone="auto"
	/>
	<SpatialCardGridSection
		section={{ id: 'brick-builds', title: heading, headline: heading }}
		list={data.list}
		cardSize="l"
		cardTone="standard"
		mediaAspect="3/2"
	/>
	<Section
		section={{
			id: 'brick-design-intro',
			title: about,
			headline: about,
			background: { color: 'muted', size: 'standard' }
		}}
	>
		<p>{data.intro}</p>
		<p>
			{de ? 'Unsere 3D-Modelle verwenden Bauteile aus der' : 'Our 3D models use parts from the'}
			<a href="https://ldraw.org/">LDraw Parts Library</a>.
			<a href={asset('assets/playground/credits.txt')}>
				{de ? 'Quellen und Lizenzen' : 'Credits and licences'}
			</a>
		</p>
	</Section>
</ContentPage>
