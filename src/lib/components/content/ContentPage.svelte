<script lang="ts">
	import { ContentPage as Page, Sections } from '@page-sections/svelte';
	import { resolveNavigation } from '@page-sections/core';
	import type { ContentPage } from '#lib/api/content.js';
	import type { NavigationEntry } from '#lib/api/navigation-api.js';
	import { pathFor } from '#lib/i18n/locale.js';
	import Features from './Features.svelte';
	import Timeline from './Timeline.svelte';
	import VideoChapters from './VideoChapters.svelte';
	let {
		page,
		navigation,
		homeLabel
	}: {
		page: ContentPage;
		navigation: NavigationEntry[];
		homeLabel: string;
	} = $props();
	const trail = $derived(
		resolveNavigation(navigation, { pathname: pathFor(page.locale, page.slug) })
	);
	const breadcrumbs = $derived(
		page.slug === ''
			? []
			: trail.activeId === page.id
				? trail.breadcrumbs
				: [...trail.breadcrumbs, { label: page.title }]
	);
</script>

<Page
	page={{ ...page, breadcrumbs }}
	id={page.id}
	lang={page.locale}
	class="site-content-page"
	manageDocumentTitle={false}
	breadcrumbHomeHref={pathFor(page.locale, '')}
	breadcrumbHomeLabel={homeLabel}
>
	<Sections
		sections={page.sections}
		renderers={{ features: Features, timeline: Timeline, videoChapters: VideoChapters }}
	/>
</Page>
