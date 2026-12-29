<script lang="ts">
	import { workshop } from '#lib/workshop.js';
	import { SpatialElementPage, Section } from '@spatial-elements/sveltekit';
	import type { PageProps } from './$types';
	import { retainSpatialPage } from '@spatial-elements/sveltekit';
	let { data: routeData }: PageProps = $props();
	const readPage = retainSpatialPage(() => routeData, 'bus');
	const content = $derived(readPage());
	const data = $derived({ ...content, ...workshop(content.locale, content.room, content.bus) });

	import { pathFor } from '#lib/i18n/locale.js';
	const origin = 'https://bergjohann.com';
	const intro = $derived(data.bus.sections.find((section) => section.type === 'richText'));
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
<SpatialElementPage
	lang={data.locale}
	breadcrumbHomeHref={data.messages.links.home}
	breadcrumbHomeLabel={data.messages.navigation.home}
	spatialElement={data.element}
>
	{#if intro}
		<Section
			section={{
				id: intro.id!,
				title: intro.title,
				headline: intro.headline,
				headingLevel: 2,
				background: { color: 'standard', size: 'full' }
			}}
		>
			<div class="interior">
				{#each intro.blocks as block (block)}
					{#if block.type === 'paragraph'}<p>{block.text}</p>{/if}
				{/each}
				{#each data.element.media ?? [] as photo (photo.id)}
					{#if photo.kind === 'image' && ['galley', 'loft', 'evening'].includes(photo.id)}
						<figure>
							<img src={photo.src} alt={photo.alt} loading="lazy" />
							<figcaption>{photo.label}</figcaption>
						</figure>
					{/if}
				{/each}
			</div>
		</Section>
	{/if}
</SpatialElementPage>

<style>
	.interior {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--ps-grid-gap);
	}
	p,
	figure {
		margin: 0;
	}
	p,
	figure:first-of-type {
		grid-column: 1/-1;
	}
	img {
		display: block;
		width: 100%;
		border-radius: var(--ps-radius);
		aspect-ratio: 4/3;
		object-fit: cover;
	}
	figure:first-of-type img {
		aspect-ratio: 1.55;
	}
	figcaption {
		font-size: 0.875rem;
		margin-top: 0.5rem;
	}
</style>
