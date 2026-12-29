<script lang="ts">
	import Link from '#lib/components/helper/Link.svelte';
	import {
		SpatialElementPage,
		SpatialAssemblySection,
		SpatialCardGridSection,
		Section
	} from '@spatial-elements/sveltekit';
	import {
		Card,
		CardGridSection,
		ContentBlock,
		ContentGrid,
		Heading,
		Image,
		MediaGridSection,
		MediaTextSection,
		Section as PageSection
	} from '@page-sections/svelte';
	import authors from '#lib/bricks/brick-authors.json';
	import type { PageData } from './$types';
	import AssemblyGuide from '#lib/bricks/AssemblyGuide.svelte';
	import ShowcaseInspection from '#lib/bricks/ShowcaseInspection.svelte';

	import { retainSpatialPage } from '@spatial-elements/sveltekit';
	let { data: routeData }: { data: PageData } = $props();
	const readPage = retainSpatialPage(() => routeData, 'editorial');
	const data = $derived(readPage());

	const de = $derived(data.locale === 'de');
	const background = { color: 'standard', size: 'standard' } as const;
	const story = $derived(data.editorial);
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
<SpatialElementPage
	lang={data.locale}
	breadcrumbHomeHref={data.messages.links.home}
	breadcrumbHomeLabel={data.messages.navigation.home}
	spatialElement={data.element}
>
	<div class="brick-editorial" data-stage-dom-content>
		<PageSection
			section={{
				id: 'description',
				title: de ? 'Beschreibung' : 'Description',
				headline: story.headline,
				headingLevel: 2,
				background
			}}
			renderHeader={false}
		>
			<div class="story">
				{#if story.panorama}
					<Image image={story.panorama} />
				{/if}
				<Heading id="description-title" level={2} size="l" text={story.headline} />
				{#if story.paragraphs}
					<ContentGrid>
						{#each story.paragraphs as paragraph (paragraph)}
							<ContentBlock span={{ m: 4, l: 6 }}><p>{paragraph}</p></ContentBlock>
						{/each}
					</ContentGrid>
				{/if}
				{#if story.articles.length}
					<MediaGridSection
						section={{
							id: 'features',
							title: de ? 'Details' : 'Features',
							headingLevel: 3,
							itemSpan: { m: 4, l: 6 },
							mediaAspect: '4/3',
							mediaFit: 'contain',
							items: story.articles
						}}
					/>
				{/if}
			</div>
		</PageSection>
		<MediaTextSection
			section={{
				id: 'included',
				title: de ? 'Das ist dabei' : 'What’s included',
				headline: de ? 'Das ist dabei' : 'What’s included',
				headingLevel: 2,
				headingSize: 'l',
				mediaSide: 'left',
				mediaWidth: 50,
				align: 'center',
				divider: 'top',
				background,
				media: { kind: 'image', image: story.included.image },
				content: story.included.content
			}}
		/>
	</div>

	<SpatialAssemblySection
		id="assembly-instructions"
		title={de ? 'Bauanleitung' : 'Assembly instructions'}
		contentSide="left"
		parts={data.inspection.definition}
		view={data.assemblyView}
	>
		{#snippet children(state)}
			<AssemblyGuide {state} inventory={data.inspection} />
		{/snippet}
	</SpatialAssemblySection>
	<ShowcaseInspection data={data.inspection} />

	<Section
		section={{
			id: 'related',
			title: de ? 'Passende Modelle' : 'Related builds',
			headline: de ? 'Passende Modelle' : 'Related builds',
			headingLevel: 2,
			background: { color: 'muted', size: 'full' }
		}}
	>
		<SpatialCardGridSection
			section={{
				id: 'more-designs',
				title: de ? 'Weitere Entwürfe von uns' : 'More of our designs',
				headline: de ? 'Weitere Entwürfe von uns' : 'More of our designs',
				introduction: data.relatedIntroduction,
				headingLevel: 3,
				headingSize: 'm'
			}}
			list={data.related}
			cardSize="m"
			mediaAspect="3/2"
		/>
		{#each data.collections as collection, index (collection.title)}
			<div class="collection">
				<CardGridSection
					section={{
						id: 'collection-' + (index + 1),
						title: collection.title,
						headline: collection.title,
						introduction: collection.introduction,
						headingLevel: 3,
						headingSize: 'm'
					}}
					list={collection.list}
					cardSize={collection.cardSize}
					mediaFit="contain"
				>
					{#snippet card(item, options)}
						<Link
							class={['reference', { figure: collection.cardSize === 's' }]}
							href={item.href!}
							target="_blank"
							rel="noopener noreferrer"
						>
							<Card
								{...options}
								item={{
									...item,
									title: collection.cardSize === 's' ? item.id + ' · ' + item.title : item.title,
									href: undefined
								}}
								headingLevel={4}
							/>
						</Link>
					{/snippet}
				</CardGridSection>
			</div>
		{/each}
	</Section>

	<Section
		section={{
			id: 'credits',
			title: de ? 'Quellen und Lizenzen' : 'Credits and licences',
			background: { color: 'muted', size: 'full' },
			spacing: 'tight'
		}}
	>
		<details class="credits">
			<summary>
				{de
					? '3D-Bauteile aus der LDraw.org Parts Library'
					: '3D parts adapted from the LDraw.org Parts Library'} · CC BY 2.0 and 4.0
			</summary>
			<p>{authors.join(', ')}</p>
			<p>
				{de ? 'Quelle' : 'Source'} — https://library.ldraw.org/library/official/ <br />
				{de
					? 'Ins GLB-Format konvertiert. Geometrie, Materialien und Aufdrucke wurden angepasst.'
					: 'Converted to GLB with adjusted meshes, materials and decorations.'}
			</p>
			<p>
				https://creativecommons.org/licenses/by/2.0/ · https://creativecommons.org/licenses/by/4.0/
			</p>
		</details>
	</Section>
</SpatialElementPage>

<style>
	.brick-editorial {
		pointer-events: auto;
	}
	.story {
		display: grid;
		gap: var(--ps-grid-headline-gap);
		grid-template-columns: minmax(0, 1fr);
	}
	/* Reserve the full composition before the lazy panorama has decoded. */
	.story > :global(picture) {
		--image-ratio: 1962 / 801;
	}
	.story :global(.ps-section-content) {
		padding: 0;
	}
	.collection {
		margin-top: var(--ps-grid-gap);
	}
	.collection :global(.ps-section-content) {
		padding-inline: 0;
	}
	p {
		margin: 0;
	}
	.credits {
		font-size: 0.875rem;
		overflow-wrap: anywhere;
	}
	@media (min-width: 2300px) {
		/* The 3XL submenu straddles the bottom edge of the reading pane. */
		.credits {
			padding-bottom: calc(var(--spatial-detail-submenu-height) / 2);
		}
	}
	.credits summary {
		cursor: pointer;
	}
	.credits p {
		margin-top: 0.75rem;
	}
	.collection :global(.reference) {
		display: grid;
		text-decoration: none;
		color: inherit;
		border-radius: var(--ps-radius);
	}
	.collection :global(.figure [data-ps-card-part='title']) {
		--ps-card-text-rows: 4;
	}
	.collection :global(.reference:hover),
	.collection :global(.reference:focus-visible) {
		outline: 2px solid var(--ps-accent);
		outline-offset: 2px;
	}
</style>
