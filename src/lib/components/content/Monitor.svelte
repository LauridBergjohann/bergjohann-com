<script lang="ts">
	import * as spatial from '@spatial-elements/sveltekit';
	import { prepareCub } from '#lib/cubFlight.js';
	import { preloadData } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PathnameWithSearchOrHash } from '$app/types';
	import type { Component } from 'svelte';
	import { fromAction } from 'svelte/attachments';
	import WindowBar from './WindowBar.svelte';
	import Editor from './Editor.svelte';
	import Mountains from './Mountains.svelte';
	import NotebookText from '@lucide/svelte/icons/notebook-text';
	import type { BlogLink } from '#lib/api/content.js';
	import { pathFor, type Locale } from '#lib/i18n/locale.js';

	let { locale, posts }: { locale: Locale; posts: BlogLink[] } = $props();
	const de = $derived(locale === 'de');
	// Installed 1.1.0 does not render the hero's surfaces snippet.
	type Display = typeof spatial extends { SpatialSurface: infer T }
		? T
		: Component<Record<string, unknown>>;
	const Surface: Display | undefined = Reflect.get(spatial, 'SpatialSurface');
	// Published versions without HTML transitions keep the ordinary link.
	type Registration = typeof spatial extends { htmlTransition: infer T }
		? T
		: (
				link: HTMLAnchorElement,
				options: {
					target: string;
					backdrop: string;
					preview: (link: HTMLAnchorElement) => HTMLElement;
				}
			) => void;
	const htmlTransition: Registration = Reflect.get(spatial, 'htmlTransition') ?? (() => {});
	const openBlog = fromAction(htmlTransition, () => ({
		target: 'blog-overview',
		backdrop: 'alpine',
		preview: (link: HTMLAnchorElement) => link.parentElement!
	}));
	// Decode the project previews on idle or explicit intent. These are the same
	// URLs used by the windows and the first row of the project library.
	let previews: HTMLImageElement[] | undefined;
	function prepareSoftware() {
		if (
			previews ||
			document.hidden ||
			(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
		)
			return;
		// Warm the model module with the same idle/data-saver policy as the artwork.
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches) prepareCub();
		previews = [
			'projects/carbon-cub',
			'projects/page-sections',
			'projects/spatial-elements',
			'projects/b-different-games',
			'projects/reel-foundations',
			'projects/reel-detail-pages',
			'hobbies/sailing'
		].map((path) => {
			const image = new Image();
			image.src = '/images/' + path + '.webp';
			void image.decode().catch(() => {});
			return image;
		});
	}
	const software = $derived(resolve(pathFor(locale, 'software') as PathnameWithSearchOrHash));
	let trigger = $state<HTMLAnchorElement>();
	// Only warm data, modules and images. Project windows belong to the software route.
	$effect(() => {
		const link = trigger;
		const url = software;
		if (
			!link ||
			!window.requestIdleCallback ||
			matchMedia('(prefers-reduced-motion: reduce)').matches
		)
			return;
		let idle = 0;
		const prepare = () => {
			if (!link.isConnected || document.hidden || !navigator.gpu) return;
			prepareSoftware();
			if (previews) void preloadData(url).catch(() => {});
		};
		const visible = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return;
			visible.disconnect();
			idle = requestIdleCallback(prepare);
		});
		visible.observe(link);
		return () => {
			visible.disconnect();
			cancelIdleCallback(idle);
		};
	});
	const screen = {
		placementId: 'office',
		target: { material: 'Dusk' },
		resolution: [540, 366],
		minWidth: 60,
		poster: true,
		interactive: true
	} as const;
</script>

{#if Surface}
	<Mountains display />
	<!-- Hidden measurement planes follow the print inside each model, excluding the oak frame. -->
	{#each [['sailing', 'sailing'], ['cycling', 'cycling-courier'], ['aviation', 'aviation-helicopter']] as [id, file] (id)}
		<Surface
			{id}
			placementId={id}
			size={[0.484, 0.27225]}
			position={[0, 0.0055, 0]}
			rotation={[-Math.PI / 2, 0, 0]}
			resolution={[960, 540]}
		>
			<div class="print" data-spatial-photo={'/images/hobbies/' + file + '.webp'}></div>
		</Surface>
	{/each}
	<Surface {...screen} id="desktop-software" region={[0.026, 0.139, 0.46, 0.752]}>
		<a
			class="window software"
			data-sveltekit-preload-data="hover"
			data-portal-trigger="alpine"
			onpointerenter={prepareSoftware}
			onfocus={prepareSoftware}
			bind:this={trigger}
			href={software}
			aria-label="Software"
		>
			<Editor {locale} />
		</a>
	</Surface>
	<Surface
		{...screen}
		id="desktop-blog"
		region={[0.514, 0.099, 0.46, 0.799]}
		resolution={[540, 384]}
	>
		<div class="window blog" data-portal-exit="right">
			<a
				class="bar"
				data-sveltekit-preload-data="hover"
				{@attach openBlog}
				href={resolve(pathFor(locale, 'blog') as PathnameWithSearchOrHash)}
			>
				<WindowBar icon={NotebookText} title="Blog" />
			</a>
			<div class="articles">
				{#each posts as post, i (post.href)}
					<a
						class="row"
						aria-label={post.title}
						href={resolve(post.href as PathnameWithSearchOrHash)}
					>
						<span class="thumb" data-spatial-html-image={i === 0 ? '' : undefined}>
							{#if post.image}
								<img
									src={post.image}
									alt=""
									onerror={(event) => event.currentTarget.setAttribute('hidden', '')}
								/>
							{/if}
							<NotebookText size={45} aria-hidden="true" />
						</span>
						<span class="summary">
							<span class="name">{post.title}</span>
							<span class="excerpt">{post.introduction}</span>
						</span>
					</a>
				{:else}
					<div class="empty">
						<img src="/images/heroes/blog-light.png" alt="" />
						{de ? 'Noch keine Beiträge.' : 'No posts yet.'}
					</div>
				{/each}
			</div>
		</div>
	</Surface>
{/if}

<style>
	.print {
		width: 100%;
		height: 100%;
	}
	.print:global([data-spatial-lifted]) {
		background: light-dark(#ddd2c2, #9b8b7b);
	}
	.window {
		--accent: light-dark(#006751, #82e1c4);
		--hover: light-dark(#d3efe5, #234541);
		display: flex;
		flex-direction: column;
		width: 100%;
		height: 100%;
		overflow: hidden;
		border: 2px solid light-dark(#34252438, #58647c);
		border-radius: 20px;
		background: light-dark(#fffaf5f7, #191f2bf7);
		color: light-dark(#14171b, #d8e1ef);
		box-shadow:
			0 10px 24px #25173560,
			0 2px 6px #241e3844;
	}
	a {
		color: inherit;
		cursor: pointer;
		text-decoration: none;
	}
	.software {
		display: block;
		overflow: visible;
		border: none;
		background: none;
	}
	.bar {
		flex: 0 0 44px;
		height: 44px;
		background: light-dark(#fff5, #222b38);
		box-shadow: inset 0 -2px #63515121;
	}
	.articles {
		display: grid;
		grid-auto-rows: minmax(0, 1fr);
		flex: 1;
		min-height: 0;
		padding: 3px 14px 8px;
	}
	/* Give an empty blog window a full-size tap target. With posts,
	   each article keeps its own link. */
	.blog:has(.empty) {
		position: relative;
	}
	.blog:has(.empty) .bar::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.row,
	.empty {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 6px;
		font-size: 28px;
		line-height: 1.05;
		font-weight: 750;
		letter-spacing: -0.035em;
	}
	.row + .row {
		border-top: 2px solid #8883;
	}
	.thumb {
		display: grid;
		place-items: center;
		width: 26%;
		flex: none;
		height: 83px;
		overflow: hidden;
		border-radius: 12px;
		background: linear-gradient(140deg, #a9d8ed, #e1ece0);
		color: #165969;
	}
	.thumb > :global(*) {
		grid-area: 1 / 1;
	}
	.thumb img {
		z-index: 1;
		width: 100%;
		height: 83px;
		object-fit: cover;
		background: inherit;
	}
	.summary {
		min-width: 0;
		text-align: left;
	}
	.name,
	.excerpt {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		overflow-wrap: anywhere;
	}
	.excerpt {
		margin-top: 5px;
		font-size: 16px;
		line-height: 1.16;
		font-weight: 450;
		letter-spacing: 0;
		opacity: 0.78;
	}
	.empty {
		flex-direction: column;
		justify-content: center;
		text-align: center;
		font-size: 34px;
	}
	.empty img {
		height: 135px;
	}
	:global(html[data-theme='dark']) .thumb img {
		filter: brightness(0.77);
	}
	.blog a:focus-visible {
		outline: 5px solid var(--spatial-surface-ink, var(--accent));
		outline-offset: -5px;
		background: var(--hover);
	}
	@media (hover: hover) {
		.blog a:hover {
			background: var(--hover);
			color: var(--accent);
		}
	}
	/* A press registers before the route has finished mounting. */
	.software:active {
		filter: brightness(1.2);
		box-shadow: 0 0 30px var(--spatial-surface-ink, var(--accent));
	}
</style>
