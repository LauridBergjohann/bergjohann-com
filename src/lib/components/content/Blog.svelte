<script lang="ts">
	import { page } from '$app/state';
	import type { RichTextContentData } from '@page-sections/core';
	import type { Snippet } from 'svelte';
	import Check from '@lucide/svelte/icons/check';
	import Rss from '@lucide/svelte/icons/rss';
	import Clock3 from '@lucide/svelte/icons/clock-3';
	import CalendarDays from '@lucide/svelte/icons/calendar-days';
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Link2 from '@lucide/svelte/icons/link-2';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import {
		Section,
		Heading,
		Chip,
		MediaTextSection,
		RichTextContent,
		Video
	} from '@page-sections/svelte';
	import type { ContentPage, BlogPreview } from '#lib/api/content.js';
	import { blogDate, readTime, filteredPosts, tagged } from '#lib/blog.js';
	import { pathFor } from '#lib/i18n/locale.js';
	import BlogArt from './BlogArt.svelte';
	import BlogCards from './BlogCards.svelte';
	import Link from '../helper/Link.svelte';

	let {
		content,
		children,
		intro,
		relatedOnly = false
	}: {
		content: ContentPage;
		intro?: RichTextContentData;
		children?: Snippet;
		relatedOnly?: boolean;
	} = $props();
	const background = { color: 'standard', size: 'standard' } as const;
	const panel = { background, layout: 'wide', style: { width: '100%' } } as const;
	const locale = $derived(content.locale);
	const de = $derived(locale === 'de');
	const index = $derived(pathFor(locale, 'blog'));
	const article = $derived(content.article);

	// Page Sections owns the heading and lead markup. Mark the actual text
	// boxes, so their margins and the reading column stay out of the flight.
	function articleParts(cover: HTMLElement) {
		const panel = cover.closest<HTMLElement>('#blog-heading');
		if (!panel || !article) return;
		const title = panel.querySelector<HTMLElement>('h1');
		const lead = panel.querySelector<HTMLElement>('.ps-prose p');
		if (title) title.dataset.spatialTransitionKey = article.id + '-title';
		if (lead) lead.dataset.spatialTransitionKey = article.id + '-description';
	}
	const magazine = $derived(content.magazine);
	const tags = $derived(magazine?.tags ?? []);
	const { active, results } = $derived(
		filteredPosts(magazine?.posts ?? [], tags, page.url.searchParams.getAll('tag'))
	);
	const filtered = $derived(active.length > 0);
	const count = $derived(
		results.length +
			' ' +
			(de
				? results.length === 1
					? 'Beitrag'
					: 'Beiträge'
				: results.length === 1
					? 'post'
					: 'posts')
	);
	const related = $derived(
		article ? (de ? 'Weitere Beiträge' : 'Related posts') : de ? 'Aus dem Blog' : 'From the blog'
	);
	const all = $derived(de ? 'Alle' : 'All');
	// The unprefixed route resolves either slug using the reader's language.
	const url = $derived(page.url.origin + '/' + content.slugs.de);
	const references = $derived(de ? 'Weiterführende Links' : 'Further reading');
	const filters = $derived(
		[{ id: '', label: all }, ...tags].map((t) => ({
			...t,
			selected: t.id ? active.includes(t.id) : !filtered
		}))
	);
	const copy = $derived(de ? 'Link kopieren' : 'Copy link');
	let copied = $state('');
	$effect(() => {
		if (copied !== url) return;
		const timer = setTimeout(() => (copied = ''), 2400);
		return () => clearTimeout(timer);
	});
	async function share(url: string) {
		try {
			await navigator.clipboard.writeText(url);
			copied = url;
		} catch {
			copied = 'fallback:' + url;
		}
	}
</script>

{#snippet check()}<Check size={17} />{/snippet}
{#snippet metadata(post: BlogPreview, full = false)}
	<div class="meta">
		<time datetime={post.publishedAt}>
			<CalendarDays size={16} />{blogDate(post.publishedAt, locale)}
		</time>
		<span><Clock3 size={16} />{readTime(post.minutes, locale)}</span>
		{#if full}
			<button type="button" onclick={() => share(url)}>
				{#if copied === url}<Check size={17} />{:else}<Link2 size={17} />{/if}
				<span aria-live="polite">
					{copied === url ? (de ? 'Link kopiert' : 'Link copied') : copy}
				</span>
			</button>
			<noscript><input aria-label={copy} readonly value={url} /></noscript>
			{#if copied === 'fallback:' + url}
				<input aria-label={copy} readonly value={url} onfocus={(e) => e.currentTarget.select()} />
			{/if}
			{#if post.updatedAt && Date.parse(post.updatedAt) > Date.parse(post.publishedAt)}
				<time datetime={post.updatedAt}>
					{de ? 'Aktualisiert am' : 'Updated'}
					{blogDate(post.updatedAt, locale)}
				</time>
			{/if}
		{/if}
	</div>
{/snippet}
{#snippet topics(post: BlogPreview)}
	<div class="topics">
		{#each post.tags as tag (tag.id)}
			<Link href={tagged(locale, tag.id)}>{tag.label}</Link>
		{/each}
	</div>
{/snippet}
{#if relatedOnly}
	<BlogCards
		posts={content.relatedPosts ?? []}
		{locale}
		title={related}
		pageEnd={!!article}
		{topics}
	/>
{:else if magazine}
	<Section
		section={{
			...content.sections[0],
			headline: content.title,
			headingAlign: 'center',
			headingSize: 'xl',
			background: { color: 'transparent', size: 'standard' },
			spacing: 'none'
		}}
	/>
	<div class="blog-panel" data-spatial-html-target="blog-overview">
		<Section
			section={{ ...panel, id: 'blog-filters', title: de ? 'Beiträge filtern' : 'Filter posts' }}
			inset
		>
			<div class="filters">
				{#each filters as tag (tag.id)}
					<form method="GET" action={index} data-sveltekit-reset="false">
						{#if tag.id}
							{#each tags as option (option.id)}
								{#if (option.id === tag.id) !== active.includes(option.id)}
									<input type="hidden" name="tag" value={option.id} />
								{/if}
							{/each}
						{/if}
						<Chip
							type="submit"
							label={tag.label}
							selected={tag.selected}
							icon={tag.selected ? check : undefined}
						/>
					</form>
				{/each}
				<div class="count">
					<span role="status" aria-atomic="true">{count}</span>
					{#if filtered}<Link href={index} data-sveltekit-reset="false">
							<RotateCcw size={16} />{de ? 'Zurücksetzen' : 'Reset'}
						</Link>{/if}
					<Link
						class="rss"
						aria-label={de ? 'RSS-Feed' : 'RSS feed'}
						href={index + '/feed.xml'}
						data-sveltekit-reload
						type="application/rss+xml"
					>
						<Rss size={21} />
					</Link>
				</div>
			</div>
			{#if !results.length}<p>
					{de ? 'Noch keine Beiträge veröffentlicht.' : 'No posts published yet.'}
				</p>{/if}
		</Section>
		{#each results as post, i (post.id)}
			<MediaTextSection
				section={{
					id: post.id,
					title: post.title,
					...panel,
					divider: 'top',
					spacing: 'tight',
					mediaWidth: 40,
					mediaSide: 'left',
					align: 'center'
				}}
			>
				{#snippet media()}
					<Link href={post.href} class="preview-image" aria-label={post.title}>
						<BlogArt {post} eager={i === 0} />
					</Link>
				{/snippet}
				<div class="summary">
					{@render metadata(post)}
					<h2 data-spatial-transition-key={post.id + '-title'}>
						<Link href={post.href}>{post.title}</Link>
					</h2>
					<p data-spatial-transition-key={post.id + '-description'}>{post.description}</p>
					{@render topics(post)}
					<Link href={post.href}>
						{de ? 'Beitrag lesen' : 'Read post'}
						<ArrowRight size={19} />
					</Link>
				</div>
			</MediaTextSection>
		{/each}
	</div>
{:else}
	{#if article}
		<Section
			data-spatial-html-target={article.id}
			section={{
				id: 'blog-heading',
				reading: true,
				title: article.title,
				layout: 'wide',
				background,
				spacing: 'tight'
			}}
			inset
		>
			<div
				class="cover"
				{@attach articleParts}
				data-spatial-transition-key={article.teaser ? article.id + '-image' : undefined}
			>
				{#if article.teaser}
					<Video video={article.teaser} />
				{:else}
					<BlogArt post={article} eager />
				{/if}
			</div>
			{@render metadata(article, true)}
			<Heading text={article.title} level={1} size="xl" />
			{#if intro}<RichTextContent content={intro} />{/if}
			{@render topics(article)}
		</Section>
	{/if}
	{@render children?.()}
	{#if article}
		<Section
			section={{
				id: 'blog-links',
				reading: true,
				title: article.projects.length ? references : 'Blog',
				background,
				layout: 'wide',
				divider: 'top',
				spacing: 'tight'
			}}
			inset
		>
			<div class="actions">
				{#if article.projects.length}
					<Heading text={references} level={2} size="m" />
					<ul>
						{#each article.projects as project (project.href)}
							<li><Link href={project.href}>{project.title}<ArrowRight size={17} /></Link></li>
						{/each}
					</ul>
				{/if}
				<Link href={index}><ArrowLeft size={17} />{de ? 'Zurück zum Blog' : 'Back to blog'}</Link>
			</div>
		</Section>
	{/if}
	{#if !article}<BlogCards
			posts={content.relatedPosts ?? []}
			{locale}
			title={related}
			pageEnd={!!article}
			{topics}
		/>{/if}
{/if}

<style>
	.meta button {
		background: transparent;
		border: 0;
		padding: 0;
		font: inherit;
		min-height: 1.625rem;
	}
	.blog-panel {
		width: min(100%, 73rem);
		margin-inline: auto;
		background: var(--ps-section-standard);
		box-shadow: 0 6px 24px rgb(21 42 39 / 10%);
		--ps-surface-shadow: none;
		--ps-media-text-margin: 0;
		--ps-media-text-inset: 0;
	}
	@media (min-width: 90rem) {
		.blog-panel {
			border-radius: var(--ps-radius);
		}
	}
	:global(.site-content-page .sections:has(> #blog-heading)) {
		--article-inset: clamp(1rem, 4vw, 4.75rem);
		--ps-reading-gap: clamp(1.75rem, 4.4vw, 5.25rem);
		--ps-reading-width: 40rem;
		--ps-reading-size: 1rem;
	}
	:global(.site-content-page .sections:has(> #blog-heading) > .ps-section) {
		scroll-margin-top: 5rem;
	}
	:global(.site-content-page .sections:has(> #blog-heading) > .ps-section > .ps-section-content) {
		padding-inline: var(--article-inset);
		padding-block: clamp(1rem, 1.65vw, 1.8rem);
	}
	:global(.site-content-page #blog-heading > .ps-section-content) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--reading-measure);
		column-gap: var(--ps-reading-gap);
		align-items: center;
		padding-block: clamp(1.75rem, 3vw, 3.3rem);
		border-bottom: 1px solid var(--ps-border);
	}
	:global(#blog-heading :is(.meta, .ps-heading, .ps-prose, .topics)) {
		grid-column: 2;
	}
	:global(#blog-heading .meta) {
		align-self: end;
	}
	:global(#blog-heading .topics) {
		align-self: start;
	}
	:global(.site-content-page #blog-heading .ps-prose) {
		/* The grid already uses the reading measure for this column. */
		max-width: 100%;
		margin-top: 1.3rem;
	}
	:global(.site-content-page #blog-heading h1) {
		font-size: clamp(1.9rem, 2.7vw, 3.15rem);
		letter-spacing: -0.043em;
		line-height: 1.09;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.cover {
		grid-column: 1;
		grid-row: 1/5;
		min-width: 0;
		overflow: hidden;
		border-radius: var(--ps-radius);
		width: 100%;
	}
	:global(.site-content-page .sections:has(> #blog-heading) > .ps-section:not(#blog-cards) h2) {
		font-size: clamp(1.4rem, 1.58vw, 1.8rem);
		letter-spacing: -0.035em;
		text-wrap: pretty;
		line-height: 1.22;
	}
	:global(
		.site-content-page
			.sections:has(> #blog-heading)
			:is(.ps-prose, .ps-prose p, .ps-prose li, .ps-media-text p, .introduction, .ps-card p)
	) {
		font-size: 1rem;
		line-height: 1.7;
		text-wrap: pretty;
		color: color-mix(in srgb, var(--foreground) 52%, var(--muted));
	}
	:global(#blog-heading ~ .ps-section .ps-prose p + p) {
		margin-block-start: 1.07em;
	}
	@container ps-content (width < 840px) {
		:global(.site-content-page .sections:has(> #blog-heading)) {
			--article-inset: clamp(1rem, 4vw, 2.25rem);
			--ps-reading-width: 100%;
		}
		:global(#blog-heading :is(.meta, .ps-heading, .ps-prose, .topics)) {
			grid-column: 1;
		}
		.cover {
			grid-row: auto;
			margin-bottom: 1.6rem;
		}
		:global(.site-content-page #blog-heading > .ps-section-content) {
			grid-template-columns: minmax(0, 1fr);
			padding-block: 1.45rem;
		}
	}

	:global(main.blog-index) {
		background: transparent;
	}
	:global(.blog-index .breadcrumbs) {
		--ps-body: var(--foreground);
	}
	:global(.blog-index .breadcrumbs [aria-current]) {
		opacity: 0.88;
	}
	:global(#blog-overview .section-heading) {
		display: grid;
		align-items: center;
		min-height: clamp(6.5rem, 8vw, 7.5rem);
	}
	:global(#blog-overview h1) {
		font-size: clamp(2.4rem, 4vw, 3.65rem);
		letter-spacing: -0.045em;
		line-height: 1.1;
	}

	:global(.blog-index .blog-panel > .ps-section > .ps-section-content) {
		padding-inline: clamp(0.75rem, 2.2vw, 2.125rem);
	}
	:global(.blog-index .ps-section:has(.ps-media-text) > .ps-section-content) {
		padding-block: 1rem;
	}
	:global(#blog-filters > .ps-section-content) {
		padding-block: 1.25rem 0.75rem;
	}

	:global(.blog-index .rss) {
		justify-content: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--ps-radius);
	}
	:global(.blog-index .rss:hover) {
		background: var(--ps-selection);
	}
	:global(.blog-panel > .ps-section .preview-image) {
		display: block;
		border-radius: var(--ps-radius);
	}
	.summary h2 :global(a) {
		color: var(--ps-ink);
		text-decoration: none;
	}
	.summary h2 {
		letter-spacing: -0.035em;
		line-height: 1.2;
		font-weight: 650;
		font-size: clamp(1.28rem, 1.85vw, 1.68rem);
		text-wrap: balance;
	}
	.topics :global(a),
	:is(.count, .summary) > :global(a) {
		text-decoration: none;
	}
	.filters,
	.count,
	.topics,
	.meta,
	.meta > *,
	.actions,
	button,
	:is(.count, .actions, .summary) > :global(a) {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}
	.filters,
	.topics,
	.actions,
	.meta {
		flex-wrap: wrap;
	}
	.count :global(a),
	.actions :global(a),
	.meta button,
	.summary > :global(a) {
		color: var(--color-link);
		font-weight: 600;
		cursor: pointer;
		width: fit-content;
	}
	:is(.count, .actions, .summary, .topics) :global(a:hover),
	button:hover {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.filters {
		gap: 0.625rem;
	}
	.count,
	.meta {
		color: var(--color-muted);
		font-size: 0.92rem;
		gap: 0.6rem 1.1rem;
	}
	.count {
		margin-left: auto;
		flex-wrap: wrap;
	}
	.actions {
		flex-direction: column;
		align-items: flex-start;
		gap: 1rem;
		max-width: var(--reading-measure);
	}
	.actions ul {
		list-style: none;
		padding: 0 0 1rem;
		margin: 0;
		width: 100%;
		border-bottom: 1px solid var(--ps-border);
	}
	.actions :global(a) {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		min-height: 2.75rem;
		text-decoration: none;
	}
	.meta input {
		min-width: 0;
		width: 100%;
		border: 1px solid var(--ps-border);
		padding: 0.5rem;
	}
	.topics {
		margin-top: 1.15rem;
	}
	.topics :global(a) {
		display: inline-flex;
		align-items: center;
		min-height: 1.85rem;
		padding: 0.2rem 0.72rem;
		background: color-mix(in srgb, var(--ps-accent) 11%, var(--ps-section-standard));
		color: var(--color-link);
		border-radius: 100px;
		font-size: 0.86rem;
		font-weight: 550;
		line-height: 1.35;
	}
	.summary > :global(a) {
		margin-top: 1.25rem;
	}
	.summary p {
		font-size: 1rem;
		line-height: 1.55;
		margin-top: 1rem;
	}
	.meta {
		margin-bottom: 1rem;
	}
	.summary {
		overflow-wrap: anywhere;
	}
	@media (max-width: 46rem) {
		:global(#blog-heading .meta) {
			padding-inline-end: 2.5rem;
		}
		.count {
			flex-basis: 100%;
			justify-content: space-between;
		}
		.filters {
			gap: 0.45rem;
		}
		:global(#blog-filters > .ps-section-content) {
			padding-block: 0.875rem 0.375rem;
		}
		:global(.blog-index .ps-section:has(.ps-media-text) > .ps-section-content) {
			padding-block: 0.75rem;
		}
	}
	@media (scripting: none) {
		.meta button {
			display: none;
		}
	}
</style>
